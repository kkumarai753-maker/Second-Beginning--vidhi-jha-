import IORedis from "ioredis";
import { env } from "../env";

/** Shared Redis connection. Null when REDIS_URL is not configured (app still works without it). */
export const redis: IORedis | null = env.REDIS_URL
  ? new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null, lazyConnect: false })
  : null;

redis?.on("error", (err) => console.error("[redis]", err.message));
