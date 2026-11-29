import express, { type Request } from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./env";
import { publicRouter } from "./routes/public";
import { adminRouter } from "./routes/admin";
import { whatsappRouter } from "./routes/whatsapp";
import { errorHandler } from "./lib/util";
import { prisma } from "./lib/prisma";
import { redis } from "./lib/redis";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN.split(",").map((s) => s.trim()), credentials: true }));
  app.use(
    express.json({
      limit: "200kb",
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = buf;
      },
    }),
  );

  app.get("/api/health", async (_req, res) => {
    const db = await prisma.$queryRaw`SELECT 1`.then(() => "ok").catch(() => "down");
    const cache = redis ? await redis.ping().then(() => "ok").catch(() => "down") : "not-configured";
    res.json({ ok: db === "ok", db, redis: cache });
  });

  app.use("/api", publicRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/whatsapp", whatsappRouter);
  app.use((_req, res) => res.status(404).json({ error: "Not found" }));
  app.use(errorHandler);
  return app;
}
