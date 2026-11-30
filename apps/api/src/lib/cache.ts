import { redis } from "./redis";

/** Small read-through cache: Redis when available, otherwise an in-process map. */
const memory = new Map<string, { value: string; expires: number }>();

export async function cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
  // Without Redis each serverless instance has its own memory, so keep it short-lived.
  // Without Redis each serverless instance has its own memory and can't see another instance's
  // invalidation, so read straight from the database to keep admin changes instantly visible.
  if (!redis) return load();
  try {
    if (redis) {
      const hit = await redis.get(key);
      if (hit) return JSON.parse(hit) as T;
    } else {
      const hit = memory.get(key);
      if (hit && hit.expires > Date.now()) return JSON.parse(hit.value) as T;
    }
  } catch (e) {
    console.warn("[cache] read failed", (e as Error).message);
  }

  const value = await load();
  const json = JSON.stringify(value);
  try {
    if (redis) await redis.set(key, json, "EX", ttlSeconds);
    else memory.set(key, { value: json, expires: Date.now() + ttlSeconds * 1000 });
  } catch (e) {
    console.warn("[cache] write failed", (e as Error).message);
  }
  return value;
}

export async function invalidate(...keys: string[]) {
  for (const k of keys) memory.delete(k);
  if (redis && keys.length) await redis.del(...keys).catch(() => undefined);
}

export const CACHE_KEYS = { site: "sb:site:v1" } as const;
