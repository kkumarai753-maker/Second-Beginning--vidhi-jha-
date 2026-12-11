import crypto from "node:crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { env } from "../env";
import { invalidate, CACHE_KEYS } from "../lib/cache";
import { ADMIN_COOKIE, requireAdmin, signAdmin, type AdminClaims } from "../middleware/auth";
import { ah, CONFIG_KEYS, parseJson, slugify, SETTING_KEYS } from "../lib/util";
import { waLink, waTemplates } from "../lib/whatsapp";
import { brandedEmail, clearMailConfig, getMailConfigPublic, saveMailConfig, sendMail } from "../lib/mailer";

export const adminRouter = Router();

const cookieOpts = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: env.NODE_ENV === "production",
  maxAge: 7 * 24 * 3600 * 1000,
  path: "/",
};

/* ---------- Auth ---------- */
adminRouter.post(
  "/login",
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 }),
  ah(async (req, res) => {
    const { email, password } = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
    const user = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }
    const token = signAdmin({ sub: user.id, email: user.email, name: user.name });
    res.cookie(ADMIN_COOKIE, token, cookieOpts).json({ name: user.name, email: user.email });
  }),
);

adminRouter.post("/logout", (_req, res) => {
  res.clearCookie(ADMIN_COOKIE, { path: "/" }).json({ ok: true });
});

/* ---------- Forgot / reset password (no sign-in needed) ---------- */
const RESET_MINUTES = 30;
const sha256 = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
const tooMany = { error: "Too many attempts. Please wait 15 minutes and try again." };
const forgotLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, message: tooMany });
const resetLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 15, message: tooMany });
const passwordRule = z.string().min(8, "Password must be at least 8 characters").max(100);
/** The website address used in reset links — from configuration, never from the request’s Host header. */
const siteOrigin = () =>
  (process.env.ADMIN_URL ? process.env.ADMIN_URL.replace(/\/admin\/?$/, "") : env.CORS_ORIGIN.split(",")[0].trim()).replace(/\/+$/, "");

adminRouter.post(
  "/forgot-password",
  forgotLimiter,
  ah(async (req, res) => {
    const { email } = z.object({ email: z.string().trim().toLowerCase().email("Please enter a valid email") }).parse(req.body);
    const mail = await getMailConfigPublic();
    // Same answer whether or not the email is an admin, so the form can’t be used to discover admin emails.
    const reply = { ok: true, emailEnabled: mail.configured };
    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user || !mail.configured) return res.json(reply);

    const token = crypto.randomBytes(32).toString("base64url");
    await prisma.$transaction([
      prisma.passwordReset.deleteMany({ where: { userId: user.id } }), // only the newest link works
      prisma.passwordReset.create({ data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + RESET_MINUTES * 60_000) } }),
    ]);
    const link = `${siteOrigin()}/admin/reset-password?token=${token}`;
    const { html, text } = brandedEmail({
      title: "Reset your admin password",
      intro: `Hello ${user.name}, we received a request to reset the password for the Second Beginning admin panel (${user.email}). Click the button below to choose a new password. This link works once and expires in ${RESET_MINUTES} minutes.`,
      button: "Choose a new password",
      link,
      outro: "If you didn’t ask for this, you can ignore this email — your password stays the same.",
    });
    try {
      await sendMail({ to: user.email, subject: "Reset your Second Beginning admin password", html, text });
    } catch (e) {
      console.error("[forgot-password] email failed:", (e as Error).message);
    }
    res.json(reply);
  }),
);

async function findValidReset(token: string) {
  const r = await prisma.passwordReset.findUnique({ where: { tokenHash: sha256(token) }, include: { user: { select: { email: true } } } });
  return r && !r.usedAt && r.expiresAt > new Date() ? r : null;
}

adminRouter.get(
  "/reset-password",
  resetLimiter,
  ah(async (req, res) => {
    const token = String(req.query.token ?? "");
    const r = token.length >= 20 ? await findValidReset(token) : null;
    res.json(r ? { valid: true, email: r.user.email } : { valid: false });
  }),
);

adminRouter.post(
  "/reset-password",
  resetLimiter,
  ah(async (req, res) => {
    const d = z.object({ token: z.string().min(20).max(200), password: passwordRule }).parse(req.body);
    const r = await findValidReset(d.token);
    if (!r) return res.status(400).json({ error: "This reset link is invalid or has expired. Please request a new one." });
    await prisma.$transaction([
      prisma.adminUser.update({ where: { id: r.userId }, data: { passwordHash: await bcrypt.hash(d.password, 12) } }),
      prisma.passwordReset.deleteMany({ where: { userId: r.userId } }),
    ]);
    res.json({ ok: true, email: r.user.email });
  }),
);

adminRouter.use(requireAdmin);

adminRouter.get("/me", (req, res) => res.json((req as unknown as { admin: unknown }).admin));

/* ---------- Dashboard overview ---------- */
adminRouter.get(
  "/overview",
  ah(async (_req, res) => {
    const now = new Date();
    const start30 = new Date(now);
    start30.setDate(now.getDate() - 29);
    start30.setHours(0, 0, 0, 0);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 3600_000);

    const [total, newWeek, members, upcoming, rsvps, last30, byStatus, bySource, recent, notifications, allInterests, areas] =
      await Promise.all([
        prisma.enquiry.count(),
        prisma.enquiry.count({ where: { createdAt: { gte: weekAgo } } }),
        prisma.enquiry.count({ where: { status: "MEMBER" } }),
        prisma.event.count({ where: { isPublished: true, OR: [{ startsAt: null }, { startsAt: { gte: now } }] } }),
        prisma.eventRsvp.count(),
        prisma.enquiry.findMany({ where: { createdAt: { gte: start30 } }, select: { createdAt: true } }),
        prisma.enquiry.groupBy({ by: ["status"], _count: true }),
        prisma.enquiry.groupBy({ by: ["source"], _count: true }),
        prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
        prisma.notificationLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
        prisma.enquiry.findMany({ select: { interests: true } }),
        prisma.enquiry.groupBy({ by: ["area"], _count: true, where: { area: { not: null } }, orderBy: { _count: { area: "desc" } }, take: 6 }),
      ]);

    const days: { date: string; enquiries: number }[] = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(start30);
      d.setDate(start30.getDate() + i);
      days.push({ date: d.toISOString().slice(0, 10), enquiries: 0 });
    }
    const idx = new Map(days.map((d, i) => [d.date, i]));
    for (const e of last30) {
      const k = e.createdAt.toISOString().slice(0, 10);
      const i = idx.get(k);
      if (i !== undefined) days[i].enquiries++;
    }

    const interestCount = new Map<string, number>();
    for (const r of allInterests) for (const i of r.interests) interestCount.set(i, (interestCount.get(i) ?? 0) + 1);

    res.json({
      kpis: { total, newWeek, members, upcoming, rsvps },
      daily: days,
      byStatus: byStatus.map((s) => ({ name: s.status, value: s._count })),
      bySource: bySource.map((s) => ({ name: s.source, value: s._count })),
      byInterest: [...interestCount.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value),
      byArea: areas.map((a) => ({ name: a.area ?? "—", value: a._count })),
      recent,
      notifications,
    });
  }),
);

/* ---------- Enquiries / members ---------- */
adminRouter.get(
  "/enquiries",
  ah(async (req, res) => {
    const q = z
      .object({
        status: z.enum(["NEW", "CONTACTED", "MEMBER", "NOT_INTERESTED"]).optional(),
        source: z.enum(["WEBSITE", "WHATSAPP", "EVENT"]).optional(),
        q: z.string().optional(),
        page: z.coerce.number().int().min(1).default(1),
      })
      .parse(req.query);
    const where: Prisma.EnquiryWhereInput = {
      status: q.status,
      source: q.source,
      ...(q.q
        ? {
            OR: [
              { name: { contains: q.q, mode: "insensitive" } },
              { phone: { contains: q.q } },
              { refCode: { contains: q.q, mode: "insensitive" } },
              { area: { contains: q.q, mode: "insensitive" } },
            ],
          }
        : {}),
    };
    const pageSize = 20;
    const [items, total] = await Promise.all([
      prisma.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (q.page - 1) * pageSize, take: pageSize }),
      prisma.enquiry.count({ where }),
    ]);
    res.json({
      items: items.map((e) => ({
        ...e,
        whatsappUrl: waLink(e.phone, waTemplates.reply(e.name, e.refCode)),
      })),
      total,
      pageSize,
    });
  }),
);

adminRouter.patch(
  "/enquiries/:id",
  ah(async (req, res) => {
    const data = z
      .object({ status: z.enum(["NEW", "CONTACTED", "MEMBER", "NOT_INTERESTED"]).optional(), notes: z.string().max(4000).optional() })
      .parse(req.body);
    const e = await prisma.enquiry.update({ where: { id: String(req.params.id) }, data });
    await invalidate(CACHE_KEYS.site);
    res.json(e);
  }),
);

adminRouter.get(
  "/enquiries.csv",
  ah(async (_req, res) => {
    const rows = await prisma.enquiry.findMany({ orderBy: { createdAt: "desc" } });
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const header = ["Ref", "Date", "Type", "Name", "Phone", "Email", "Area", "Age group", "Interests", "Source", "Status", "Message"];
    const lines = rows.map((r) =>
      [r.refCode, r.createdAt.toISOString(), r.type, r.name, r.phone, r.email, r.area, r.ageGroup, r.interests.join("; "), r.source, r.status, r.message]
        .map(esc)
        .join(","),
    );
    res
      .setHeader("Content-Type", "text/csv; charset=utf-8")
      .setHeader("Content-Disposition", 'attachment; filename="second-beginning-enquiries.csv"')
      .send("﻿" + [header.join(","), ...lines].join("\n"));
  }),
);

/* ---------- Events ---------- */
const eventSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(3).max(2000),
  category: z.string().trim().min(2).max(60),
  startsAt: z
    .string()
    .datetime({ offset: true })
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
  venue: z.string().trim().max(200).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  isPublished: z.boolean().default(true),
});

adminRouter.get(
  "/events",
  ah(async (_req, res) => {
    const events = await prisma.event.findMany({
      orderBy: [{ startsAt: { sort: "desc", nulls: "first" } }],
      include: { _count: { select: { rsvps: true } } },
    });
    res.json(events.map(({ _count, ...e }) => ({ ...e, rsvpCount: _count.rsvps })));
  }),
);

adminRouter.post(
  "/events",
  ah(async (req, res) => {
    const d = eventSchema.parse(req.body);
    const base = slugify(d.title) || "event";
    const exists = await prisma.event.count({ where: { slug: { startsWith: base } } });
    const event = await prisma.event.create({
      data: { ...d, startsAt: d.startsAt ? new Date(d.startsAt) : null, slug: exists ? `${base}-${exists + 1}` : base },
    });
    await invalidate(CACHE_KEYS.site);
    res.status(201).json(event);
  }),
);

adminRouter.patch(
  "/events/:id",
  ah(async (req, res) => {
    const d = eventSchema.partial().parse(req.body);
    const event = await prisma.event.update({
      where: { id: String(req.params.id) },
      data: { ...d, startsAt: d.startsAt === undefined ? undefined : d.startsAt ? new Date(d.startsAt) : null },
    });
    await invalidate(CACHE_KEYS.site);
    res.json(event);
  }),
);

adminRouter.delete(
  "/events/:id",
  ah(async (req, res) => {
    await prisma.event.delete({ where: { id: String(req.params.id) } });
    await invalidate(CACHE_KEYS.site);
    res.json({ ok: true });
  }),
);

adminRouter.get(
  "/events/:id/rsvps",
  ah(async (req, res) => {
    const rsvps = await prisma.eventRsvp.findMany({ where: { eventId: String(req.params.id) }, orderBy: { createdAt: "desc" } });
    res.json(rsvps.map((r) => ({ ...r, whatsappUrl: waLink(r.phone, `Namaste ${r.name.split(" ")[0]} ji! `) })));
  }),
);

/* ---------- Testimonials ---------- */
const testimonialSchema = z.object({
  name: z.string().trim().min(2).max(80),
  location: z.string().trim().max(80).nullable().optional(),
  quote: z.string().trim().min(5).max(600),
  isPublished: z.boolean().default(false),
});

adminRouter.get("/testimonials", ah(async (_req, res) => res.json(await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }))));
adminRouter.post(
  "/testimonials",
  ah(async (req, res) => {
    const t = await prisma.testimonial.create({ data: testimonialSchema.parse(req.body) });
    await invalidate(CACHE_KEYS.site);
    res.status(201).json(t);
  }),
);
adminRouter.patch(
  "/testimonials/:id",
  ah(async (req, res) => {
    const t = await prisma.testimonial.update({ where: { id: String(req.params.id) }, data: testimonialSchema.partial().parse(req.body) });
    await invalidate(CACHE_KEYS.site);
    res.json(t);
  }),
);
adminRouter.delete(
  "/testimonials/:id",
  ah(async (req, res) => {
    await prisma.testimonial.delete({ where: { id: String(req.params.id) } });
    await invalidate(CACHE_KEYS.site);
    res.json({ ok: true });
  }),
);

/* ---------- Team ---------- */
const teamSchema = z.object({
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(600).nullable().optional(),
  photoUrl: z.string().trim().max(500).nullable().optional(),
  order: z.coerce.number().int().default(0),
});
adminRouter.get("/team", ah(async (_req, res) => res.json(await prisma.teamMember.findMany({ orderBy: { order: "asc" } }))));
adminRouter.post(
  "/team",
  ah(async (req, res) => {
    const t = await prisma.teamMember.create({ data: teamSchema.parse(req.body) });
    await invalidate(CACHE_KEYS.site);
    res.status(201).json(t);
  }),
);
adminRouter.patch(
  "/team/:id",
  ah(async (req, res) => {
    const t = await prisma.teamMember.update({ where: { id: String(req.params.id) }, data: teamSchema.partial().parse(req.body) });
    await invalidate(CACHE_KEYS.site);
    res.json(t);
  }),
);
adminRouter.delete(
  "/team/:id",
  ah(async (req, res) => {
    await prisma.teamMember.delete({ where: { id: String(req.params.id) } });
    await invalidate(CACHE_KEYS.site);
    res.json({ ok: true });
  }),
);

/* ---------- Settings ---------- */
adminRouter.get(
  "/settings",
  ah(async (_req, res) => {
    const rows = await prisma.setting.findMany();
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    res.json(Object.fromEntries(SETTING_KEYS.map((k) => [k, map[k] ?? ""])));
  }),
);

adminRouter.put(
  "/settings",
  ah(async (req, res) => {
    const shape = Object.fromEntries(SETTING_KEYS.map((k) => [k, z.string().max(2000).optional()]));
    const data = z.object(shape).parse(req.body) as Record<string, string | undefined>;
    await prisma.$transaction(
      Object.entries(data)
        .filter(([, v]) => v !== undefined)
        .map(([key, value]) => prisma.setting.upsert({ where: { key }, create: { key, value: value! }, update: { value: value! } })),
    );
    await invalidate(CACHE_KEYS.site);
    res.json({ ok: true });
  }),
);

/* ---------- Website editor: content, theme (colours), homepage layout ---------- */
adminRouter.get(
  "/site-config",
  ah(async (_req, res) => {
    const rows = await prisma.setting.findMany({ where: { key: { in: [...CONFIG_KEYS] } } });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    res.json({ content: parseJson(map.content), theme: parseJson(map.theme), layout: parseJson(map.layout) });
  }),
);

adminRouter.put(
  "/site-config",
  ah(async (req, res) => {
    const body = z
      .object({ content: z.record(z.string(), z.unknown()).optional(), theme: z.record(z.string(), z.unknown()).optional(), layout: z.record(z.string(), z.unknown()).optional() })
      .parse(req.body);
    const ops = Object.entries(body)
      .filter(([, v]) => v !== undefined)
      .map(([key, v]) => {
        const value = JSON.stringify(v);
        if (value.length > 400_000) throw new Error(`${key} is too large`);
        return prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
      });
    await prisma.$transaction(ops);
    await invalidate(CACHE_KEYS.site);
    res.json({ ok: true });
  }),
);

/** Removes one saved section so the website falls back to its built-in default. */
adminRouter.delete(
  "/site-config/:key",
  ah(async (req, res) => {
    const key = z.enum(CONFIG_KEYS).parse(req.params.key);
    await prisma.setting.deleteMany({ where: { key } });
    await invalidate(CACHE_KEYS.site);
    res.json({ ok: true });
  }),
);

/* ---------- Media library (uploads) ---------- */
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];

adminRouter.get(
  "/media",
  ah(async (_req, res) => {
    const items = await prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, mime: true, size: true, width: true, height: true, alt: true, createdAt: true },
    });
    res.json(items.map((m) => ({ ...m, url: `/api/media/${m.id}` })));
  }),
);

adminRouter.post(
  "/media",
  ah(async (req, res) => {
    const b = z
      .object({
        filename: z.string().trim().min(1).max(200),
        mime: z.string().refine((m) => ALLOWED_MIME.includes(m), "Only JPG, PNG, WebP, GIF or SVG images"),
        data: z.string().min(10), // base64
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
        alt: z.string().max(300).optional(),
      })
      .parse(req.body);
    const buf = Buffer.from(b.data, "base64");
    if (buf.length > 4 * 1024 * 1024) return res.status(400).json({ error: "Image is too large (max 4 MB after compression)" });
    if (b.mime === "image/svg+xml" && /<script|on\w+=|javascript:/i.test(buf.toString("utf8"))) {
      return res.status(400).json({ error: "This SVG contains scripts and can’t be used" });
    }
    const m = await prisma.media.create({
      data: { filename: b.filename, mime: b.mime, data: buf, size: buf.length, width: b.width, height: b.height, alt: b.alt },
      select: { id: true, filename: true, mime: true, size: true, width: true, height: true },
    });
    res.status(201).json({ ...m, url: `/api/media/${m.id}` });
  }),
);

adminRouter.delete(
  "/media/:id",
  ah(async (req, res) => {
    await prisma.media.delete({ where: { id: String(req.params.id) } });
    res.json({ ok: true });
  }),
);

/* ---------- Gallery ---------- */
const gallerySchema = z.object({
  url: z.string().trim().min(1).max(500),
  caption: z.string().trim().max(200).default(""),
  order: z.coerce.number().int().default(0),
});
adminRouter.get("/gallery", ah(async (_req, res) => res.json(await prisma.galleryImage.findMany({ orderBy: { order: "asc" } }))));
adminRouter.post(
  "/gallery",
  ah(async (req, res) => {
    const d = gallerySchema.parse(req.body);
    const last = await prisma.galleryImage.aggregate({ _max: { order: true } });
    const g = await prisma.galleryImage.create({ data: { ...d, order: d.order || (last._max.order ?? 0) + 1 } });
    await invalidate(CACHE_KEYS.site);
    res.status(201).json(g);
  }),
);
adminRouter.patch(
  "/gallery/:id",
  ah(async (req, res) => {
    const g = await prisma.galleryImage.update({ where: { id: String(req.params.id) }, data: gallerySchema.partial().parse(req.body) });
    await invalidate(CACHE_KEYS.site);
    res.json(g);
  }),
);
adminRouter.put(
  "/gallery-order",
  ah(async (req, res) => {
    const ids = z.array(z.string()).max(500).parse(req.body.ids);
    await prisma.$transaction(ids.map((id, i) => prisma.galleryImage.update({ where: { id }, data: { order: i + 1 } })));
    await invalidate(CACHE_KEYS.site);
    res.json({ ok: true });
  }),
);
adminRouter.delete(
  "/gallery/:id",
  ah(async (req, res) => {
    await prisma.galleryImage.delete({ where: { id: String(req.params.id) } });
    await invalidate(CACHE_KEYS.site);
    res.json({ ok: true });
  }),
);

/* ---------- Admin users & password ---------- */
adminRouter.get(
  "/users",
  ah(async (_req, res) => {
    res.json(await prisma.adminUser.findMany({ select: { id: true, name: true, email: true, createdAt: true }, orderBy: { createdAt: "asc" } }));
  }),
);

adminRouter.post(
  "/users",
  ah(async (req, res) => {
    const d = z
      .object({ name: z.string().trim().min(2).max(80), email: z.string().trim().toLowerCase().email(), password: z.string().min(8, "Password must be at least 8 characters").max(100) })
      .parse(req.body);
    if (await prisma.adminUser.findUnique({ where: { email: d.email } })) return res.status(400).json({ error: "This email is already an admin" });
    const u = await prisma.adminUser.create({
      data: { name: d.name, email: d.email, passwordHash: await bcrypt.hash(d.password, 12) },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    res.status(201).json(u);
  }),
);

adminRouter.delete(
  "/users/:id",
  ah(async (req, res) => {
    const me = (req as unknown as { admin: AdminClaims }).admin;
    if (String(req.params.id) === me.sub) return res.status(400).json({ error: "You can’t remove your own account" });
    if ((await prisma.adminUser.count()) <= 1) return res.status(400).json({ error: "At least one admin is required" });
    await prisma.adminUser.delete({ where: { id: String(req.params.id) } });
    res.json({ ok: true });
  }),
);

adminRouter.post(
  "/password",
  ah(async (req, res) => {
    const me = (req as unknown as { admin: AdminClaims }).admin;
    const d = z.object({ current: z.string().min(1), next: passwordRule }).parse(req.body);
    const u = await prisma.adminUser.findUnique({ where: { id: me.sub } });
    if (!u || !(await bcrypt.compare(d.current, u.passwordHash))) return res.status(400).json({ error: "Current password is wrong" });
    await prisma.adminUser.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(d.next, 12) } });
    res.json({ ok: true });
  }),
);

/** Another admin sets a new password for someone who is locked out. */
adminRouter.post(
  "/users/:id/password",
  ah(async (req, res) => {
    const me = (req as unknown as { admin: AdminClaims }).admin;
    if (String(req.params.id) === me.sub) return res.status(400).json({ error: "Use “Change my password” for your own account" });
    const { password } = z.object({ password: passwordRule }).parse(req.body);
    const u = await prisma.adminUser.findUnique({ where: { id: String(req.params.id) } });
    if (!u) return res.status(404).json({ error: "Admin not found" });
    await prisma.$transaction([
      prisma.adminUser.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(password, 12) } }),
      prisma.passwordReset.deleteMany({ where: { userId: u.id } }),
    ]);
    res.json({ ok: true });
  }),
);

/* ---------- Email sending (for password-reset links) ---------- */
adminRouter.get("/mail-settings", ah(async (_req, res) => res.json(await getMailConfigPublic())));
adminRouter.put(
  "/mail-settings",
  ah(async (req, res) => {
    const d = z
      .object({
        host: z.string().trim().min(3).max(200),
        port: z.coerce.number().int().min(1).max(65535),
        user: z.string().trim().email("Enter the full email address, e.g. name@gmail.com"),
        pass: z.string().max(200).optional(),
        fromName: z.string().trim().min(2).max(80).default("Second Beginning"),
      })
      .parse(req.body);
    await saveMailConfig(d);
    res.json(await getMailConfigPublic());
  }),
);
adminRouter.delete(
  "/mail-settings",
  ah(async (_req, res) => {
    await clearMailConfig();
    res.json(await getMailConfigPublic());
  }),
);
adminRouter.post(
  "/mail-settings/test",
  ah(async (req, res) => {
    const me = (req as unknown as { admin: AdminClaims }).admin;
    const { html, text } = brandedEmail({
      title: "Email sending works",
      intro: "This is a test from your Second Beginning admin panel. Password-reset emails will be sent from this address.",
      button: "Open the admin panel",
      link: `${siteOrigin()}/admin`,
      outro: "No action needed.",
    });
    try {
      await sendMail({ to: me.email, subject: "Test email from Second Beginning", html, text });
    } catch (e) {
      return res.status(400).json({ error: `Could not send: ${(e as Error).message}` });
    }
    res.json({ ok: true, to: me.email });
  }),
);

/* ---------- Careers: vacancies & applications ---------- */
const jobSchema = z.object({
  title: z.string().trim().min(2).max(120),
  type: z.string().trim().min(2).max(40).default("Full-time"),
  location: z.string().trim().min(2).max(120).default("Nagpur"),
  description: z.string().trim().min(5).max(4000),
  requirements: z.string().trim().max(4000).default(""),
  lastDate: z.string().nullable().optional().or(z.literal("").transform(() => null)),
  isOpen: z.boolean().default(true),
});
const toDate = (v: string | null | undefined) => (v === undefined ? undefined : v ? new Date(v) : null);

adminRouter.get(
  "/jobs",
  ah(async (_req, res) => {
    const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, include: { _count: { select: { applications: true } } } });
    res.json(jobs.map(({ _count, ...j }) => ({ ...j, applicationCount: _count.applications })));
  }),
);
adminRouter.post(
  "/jobs",
  ah(async (req, res) => {
    const d = jobSchema.parse(req.body);
    res.status(201).json(await prisma.job.create({ data: { ...d, lastDate: toDate(d.lastDate) } }));
  }),
);
adminRouter.patch(
  "/jobs/:id",
  ah(async (req, res) => {
    const d = jobSchema.partial().parse(req.body);
    res.json(await prisma.job.update({ where: { id: String(req.params.id) }, data: { ...d, lastDate: toDate(d.lastDate) } }));
  }),
);
adminRouter.delete(
  "/jobs/:id",
  ah(async (req, res) => {
    await prisma.job.delete({ where: { id: String(req.params.id) } });
    res.json({ ok: true });
  }),
);
adminRouter.get(
  "/applications",
  ah(async (req, res) => {
    const jobId = typeof req.query.jobId === "string" ? req.query.jobId : undefined;
    const apps = await prisma.jobApplication.findMany({ where: { jobId }, orderBy: { createdAt: "desc" }, include: { job: { select: { title: true } } } });
    res.json(apps.map((a) => ({ ...a, jobTitle: a.job.title, whatsappUrl: waLink(a.phone, waTemplates.reply(a.name, a.refCode)) })));
  }),
);
adminRouter.patch(
  "/applications/:id",
  ah(async (req, res) => {
    const { status } = z.object({ status: z.enum(["NEW", "SHORTLISTED", "CONTACTED", "SELECTED", "REJECTED"]) }).parse(req.body);
    res.json(await prisma.jobApplication.update({ where: { id: String(req.params.id) }, data: { status } }));
  }),
);
