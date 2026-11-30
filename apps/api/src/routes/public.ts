import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { cached, CACHE_KEYS } from "../lib/cache";
import { ah, CONFIG_KEYS, parseJson, refCode, SETTING_KEYS } from "../lib/util";
import { waLink, waTemplates } from "../lib/whatsapp";
import { enqueue } from "../jobs/queue";

export const publicRouter = Router();

const formLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });

const phoneSchema = z
  .string()
  .trim()
  .transform((s) => s.replace(/[\s-]/g, ""))
  .refine((s) => /^(\+?91)?[6-9]\d{9}$/.test(s), "Enter a valid 10-digit Indian mobile number");

async function loadSettings() {
  const rows = await prisma.setting.findMany({ where: { key: { in: [...SETTING_KEYS] } } });
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, string>;
  for (const k of SETTING_KEYS) map[k] ??= "";
  return map;
}

async function loadConfig() {
  const rows = await prisma.setting.findMany({ where: { key: { in: [...CONFIG_KEYS] } } });
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { content: parseJson(map.content), theme: parseJson(map.theme), layout: parseJson(map.layout) };
}

/** Everything the public site needs in one cached call. */
publicRouter.get(
  "/site",
  ah(async (_req, res) => {
    const data = await cached(CACHE_KEYS.site, 60, async () => {
      const [config, settings, team, events, testimonials, gallery, members, eventsHeld] = await Promise.all([
        loadConfig(),
        loadSettings(),
        prisma.teamMember.findMany({ orderBy: { order: "asc" } }),
        prisma.event.findMany({
          where: { isPublished: true, OR: [{ startsAt: null }, { startsAt: { gte: new Date(Date.now() - 6 * 3600_000) } }] },
          orderBy: [{ startsAt: { sort: "asc", nulls: "last" } }, { createdAt: "asc" }],
          include: { _count: { select: { rsvps: true } } },
          take: 12,
        }),
        prisma.testimonial.findMany({ where: { isPublished: true }, orderBy: { createdAt: "desc" } }),
        prisma.galleryImage.findMany({ orderBy: { order: "asc" } }),
        prisma.enquiry.count({ where: { status: "MEMBER" } }),
        prisma.event.count({ where: { startsAt: { lt: new Date() } } }),
      ]);
      return {
        ...config,
        settings,
        team,
        events: events.map(({ _count, ...e }) => ({ ...e, rsvpCount: _count.rsvps })),
        testimonials,
        gallery,
        stats: { members, eventsHeld },
      };
    });
    res.set("Cache-Control", "no-store").json(data);
  }),
);

const enquirySchema = z.object({
  type: z.enum(["MEMBERSHIP", "CONTACT"]).default("MEMBERSHIP"),
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email").max(120).optional().or(z.literal("").transform(() => undefined)),
  area: z.string().trim().max(80).optional(),
  ageGroup: z.string().trim().max(20).optional(),
  interests: z.array(z.string().max(60)).max(12).default([]),
  message: z.string().trim().max(1000).optional(),
  whatsappOptIn: z.boolean().default(true),
  website: z.string().optional(), // honeypot
});

publicRouter.post(
  "/enquiries",
  formLimiter,
  ah(async (req, res) => {
    const body = enquirySchema.parse(req.body);
    if (body.website) return res.status(201).json({ refCode: "SB-OK" }); // bot
    const { website: _hp, ...data } = body;
    const enquiry = await prisma.enquiry.create({ data: { ...data, refCode: refCode() } });

    await enqueue({ kind: "member-welcome", enquiryId: enquiry.id });
    await enqueue({ kind: "admin-alert", enquiryId: enquiry.id });

    const settings = await loadSettings();
    const text = enquiry.type === "MEMBERSHIP" ? waTemplates.membership(enquiry) : waTemplates.contact(enquiry);
    res.status(201).json({ refCode: enquiry.refCode, whatsappUrl: waLink(settings.whatsappNumber, text) });
  }),
);

publicRouter.get(
  "/events",
  ah(async (_req, res) => {
    const events = await prisma.event.findMany({
      where: { isPublished: true },
      orderBy: [{ startsAt: { sort: "asc", nulls: "last" } }, { createdAt: "asc" }],
      include: { _count: { select: { rsvps: true } } },
    });
    res.set("Cache-Control", "no-store").json(events.map(({ _count, ...e }) => ({ ...e, rsvpCount: _count.rsvps })));
  }),
);

const rsvpSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: phoneSchema,
  guests: z.coerce.number().int().min(0).max(5).default(0),
});

publicRouter.post(
  "/events/:id/rsvp",
  formLimiter,
  ah(async (req, res) => {
    const body = rsvpSchema.parse(req.body);
    const event = await prisma.event.findFirst({ where: { id: String(req.params.id), isPublished: true } });
    if (!event) return res.status(404).json({ error: "Event not found" });

    const rsvp = await prisma.eventRsvp.upsert({
      where: { eventId_phone: { eventId: event.id, phone: body.phone } },
      create: { ...body, eventId: event.id },
      update: { name: body.name, guests: body.guests },
    });

    if (event.startsAt) {
      const delayMs = event.startsAt.getTime() - 24 * 3600_000 - Date.now();
      if (delayMs > 0) await enqueue({ kind: "event-reminder", rsvpId: rsvp.id }, { delayMs });
    }
    const settings = await loadSettings();
    res.status(201).json({
      ok: true,
      whatsappUrl: waLink(
        settings.whatsappNumber,
        waTemplates.rsvp({
          ...body,
          event: event.title,
          when: event.startsAt?.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }),
        }),
      ),
    });
  }),
);

/** Serves images uploaded from the admin panel. */
publicRouter.get(
  "/media/:id",
  ah(async (req, res) => {
    const m = await prisma.media.findUnique({ where: { id: String(req.params.id) } });
    if (!m) return res.status(404).json({ error: "Not found" });
    res
      .set("Content-Type", m.mime)
      .set("Cache-Control", "public, max-age=31536000, immutable")
      .set("Cross-Origin-Resource-Policy", "cross-origin")
      .send(Buffer.from(m.data));
  }),
);

/* ---------- Careers ---------- */
publicRouter.get(
  "/careers",
  ah(async (_req, res) => {
    const jobs = await prisma.job.findMany({
      where: { isOpen: true, OR: [{ lastDate: null }, { lastDate: { gte: new Date(Date.now() - 24 * 3600_000) } }] },
      orderBy: { createdAt: "desc" },
    });
    res.set("Cache-Control", "no-store").json(jobs);
  }),
);

const applySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email").max(120).optional().or(z.literal("").transform(() => undefined)),
  experience: z.string().trim().max(300).optional(),
  message: z.string().trim().max(1500).optional(),
  resumeUrl: z.string().trim().url("Enter a valid link").max(500).optional().or(z.literal("").transform(() => undefined)),
  website: z.string().optional(), // honeypot
});

publicRouter.post(
  "/careers/:id/apply",
  formLimiter,
  ah(async (req, res) => {
    const body = applySchema.parse(req.body);
    if (body.website) return res.status(201).json({ refCode: "SB-OK" });
    const job = await prisma.job.findFirst({ where: { id: String(req.params.id), isOpen: true } });
    if (!job) return res.status(404).json({ error: "This vacancy is closed" });
    const { website: _hp, ...data } = body;
    const app = await prisma.jobApplication.create({ data: { ...data, jobId: job.id, refCode: refCode() } });
    const settings = await loadSettings();
    res.status(201).json({
      refCode: app.refCode,
      whatsappUrl: waLink(settings.whatsappNumber, waTemplates.application({ ...app, job: job.title })),
    });
  }),
);
