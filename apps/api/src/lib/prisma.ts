import { AsyncLocalStorage } from "node:async_hooks";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../env";

// Rust-free Prisma client (WASM query compiler) over node-postgres — light and serverless-friendly.
const schema = new URL(env.DATABASE_URL).searchParams.get("schema") ?? undefined;

export function createPrisma(poolSize?: number) {
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL, ...(poolSize ? { max: poolSize } : {}) }, { schema });
  return new PrismaClient({ adapter });
}

/**
 * Per-request client scope. Cloudflare Workers can't reuse a database socket across
 * requests, so the Workers entry runs each request inside `prismaScope.run(client, …)`.
 * Everywhere else (Vercel, local Node) there is no scope and one shared client is used.
 */
export const prismaScope = new AsyncLocalStorage<PrismaClient>();
let shared: PrismaClient | undefined;

function current(): PrismaClient {
  return prismaScope.getStore() ?? (shared ??= createPrisma());
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = current();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
