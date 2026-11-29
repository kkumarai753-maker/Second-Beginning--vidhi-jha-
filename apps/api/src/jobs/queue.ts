import { Queue, Worker } from "bullmq";
import { redis } from "../lib/redis";
import { processJob, type JobData } from "./processor";

export const QUEUE_NAME = "sb-notifications";

export const queue = redis ? new Queue<JobData>(QUEUE_NAME, { connection: redis }) : null;

/** Adds a job to BullMQ; without Redis, runs it in the background in-process so nothing is lost. */
export async function enqueue(data: JobData, opts: { delayMs?: number } = {}) {
  if (queue) {
    await queue.add(data.kind, data, {
      delay: opts.delayMs,
      attempts: 3,
      backoff: { type: "exponential", delay: 30_000 },
      removeOnComplete: 500,
      removeOnFail: 1000,
    });
    return;
  }
  if (opts.delayMs && opts.delayMs > 0) return; // delayed jobs need Redis
  // No Redis (e.g. serverless): run now so the work finishes before the function freezes.
  await processJob(data).catch((e) => console.error("[job inline]", e));
}

export function startWorker() {
  if (!redis) {
    console.log("[worker] REDIS_URL not set — jobs run inline in the API process");
    return null;
  }
  const worker = new Worker<JobData>(QUEUE_NAME, (job) => processJob(job.data), { connection: redis, concurrency: 5 });
  worker.on("failed", (job, err) => console.error(`[worker] ${job?.name} failed:`, err.message));
  console.log("[worker] BullMQ worker listening on", QUEUE_NAME);
  return worker;
}
