// Cloudflare Workers entry for the Second Beginning API.
// The same Express app as Vercel/Node, served through Workers' Node.js HTTP support.
// The app is loaded on the first request, so a missing secret shows up as an error
// response (and in the logs) instead of blocking the deploy.
// @ts-expect-error — provided by the Workers runtime (nodejs_compat)
import { httpServerHandler } from "cloudflare:node";
import type { RequestHandler } from "express";

const PORT = 8787;
const http = httpServerHandler({ port: PORT });

let ready: Promise<void> | undefined;
function start() {
  return (ready ??= (async () => {
    const { createApp } = await import("../src/app");
    const { createPrisma, prismaScope } = await import("../src/lib/prisma");
    // One database connection per request; closed when the response is done.
    const perRequest: RequestHandler = (_req, res, next) => {
      const client = createPrisma(1);
      res.on("close", () => void client.$disconnect().catch(() => undefined));
      prismaScope.run(client, next);
    };
    createApp({ perRequest }).listen(PORT);
  })().catch((e) => {
    ready = undefined;
    throw e;
  }));
}

/** Hourly: WhatsApp reminders for events starting in 23–24 hours (replaces BullMQ delayed jobs). */
async function sendEventReminders() {
  const { createPrisma, prisma, prismaScope } = await import("../src/lib/prisma");
  const { processJob } = await import("../src/jobs/processor");
  const client = createPrisma(1);
  try {
    await prismaScope.run(client, async () => {
      const now = Date.now();
      const rsvps = await prisma.eventRsvp.findMany({
        where: { event: { isPublished: true, startsAt: { gte: new Date(now + 23 * 3600_000), lt: new Date(now + 24 * 3600_000) } } },
        select: { id: true },
      });
      for (const r of rsvps) await processJob({ kind: "event-reminder", rsvpId: r.id }).catch((e) => console.error("[reminder]", e));
      console.log(`[cron] event reminders: ${rsvps.length}`);
    });
  } finally {
    await client.$disconnect().catch(() => undefined);
  }
}

type Ctx = { waitUntil(p: Promise<unknown>): void };

export default {
  async fetch(request: Request, env: unknown, ctx: Ctx) {
    try {
      await start();
    } catch (e) {
      console.error("[startup]", e);
      return Response.json({ error: "API is not configured yet", detail: (e as Error).message.slice(0, 300) }, { status: 503 });
    }
    // Give Express (trust proxy = 1) the visitor's real IP for rate limiting
    const ip = request.headers.get("cf-connecting-ip");
    if (ip) {
      const headers = new Headers(request.headers);
      headers.set("x-forwarded-for", ip);
      request = new Request(request, { headers });
    }
    return http.fetch(request, env, ctx);
  },
  scheduled(_controller: unknown, _env: unknown, ctx: Ctx) {
    ctx.waitUntil(sendEventReminders());
  },
};
