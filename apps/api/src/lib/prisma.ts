import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../env";

// Rust-free Prisma client (WASM query compiler) over node-postgres — light and serverless-friendly.
const schema = new URL(env.DATABASE_URL).searchParams.get("schema") ?? undefined;
const adapter = new PrismaPg({ connectionString: env.DATABASE_URL }, { schema });

export const prisma = new PrismaClient({ adapter });
