import express, { type Request, type RequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./env";
import { publicRouter } from "./routes/public";
import { adminRouter } from "./routes/admin";
import { whatsappRouter } from "./routes/whatsapp";
import { errorHandler } from "./lib/util";
import { prisma } from "./lib/prisma";
import { redis } from "./lib/redis";

export function createApp(opts: { perRequest?: RequestHandler } = {}) {
  const app = express();
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()), credentials: true }));
  app.use(
    express.json({
      limit: "6mb", // allows compressed image uploads from the admin panel
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = buf;
      },
    }),
  );
  // Runs after body parsing so the per-request context reaches every route handler
  if (opts.perRequest) app.use(opts.perRequest);

  app.get("/api/health", async (_req, res) => {
    const db = await prisma.$queryRaw`SELECT 1`.then(() => "ok").catch(() => "down");
    const cache = redis ? await redis.ping().then(() => "ok").catch(() => "down") : "not-configured";
    res.json({ ok: db === "ok", db, redis: cache });
  });

  // Opening the backend link in a browser goes straight to the admin panel on the website
  const adminUrl = (process.env.ADMIN_URL || `${env.CORS_ORIGIN.split(",")[0].trim()}/admin`).replace(/\/+$/, "");
  app.get(["/", "/admin", "/api"], (_req, res) => res.redirect(302, adminUrl));

  // Server / database status page
  app.get("/status", async (_req, res) => {
    const db = await prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false);
    const [members, enquiries, events] = db
      ? await Promise.all([prisma.enquiry.count({ where: { status: "MEMBER" } }), prisma.enquiry.count(), prisma.event.count()])
      : [0, 0, 0];
    const row = (k: string, v: string, ok = true) =>
      `<tr><td>${k}</td><td style="font-weight:700;color:${ok ? "#184830" : "#b42318"}">${v}</td></tr>`;
    res.type("html").send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Second Beginning API</title><style>body{font-family:system-ui,sans-serif;background:#f8f4fc;color:#241b2e;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px}
main{background:#fff;border-radius:20px;padding:32px;max-width:460px;width:100%;box-shadow:0 20px 40px -24px rgba(60,24,84,.45)}h1{color:#3c1854;margin:0 0 4px}p{color:#5f566b;margin:0 0 20px}
table{width:100%;border-collapse:collapse}td{padding:10px 0;border-top:1px solid #e6ddef}</style></head><body><main>
<h1>Second Beginning API</h1><p>Backend for the Second Beginning website and admin panel. <a href="${adminUrl}" style="color:#3c1854;font-weight:700">Open admin panel →</a></p><table>
${row("Server", "Running ✓")}${row("Database", db ? "Connected ✓" : "Not connected ✗", db)}${row("Redis cache", redis ? "Connected" : "Not set (optional)")}
${row("Enquiries saved", String(enquiries))}${row("Members", String(members))}${row("Events", String(events))}</table></main></body></html>`);
  });

  app.use("/api", publicRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/whatsapp", whatsappRouter);
  app.use((_req, res) => res.status(404).json({ error: "Not found" }));
  app.use(errorHandler);
  return app;
}
