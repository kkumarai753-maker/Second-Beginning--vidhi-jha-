import { env } from "./env";
import { createApp } from "./app";
import { startWorker } from "./jobs/queue";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`[api] Second Beginning API on http://localhost:${env.PORT}`);
});

// On a single server, run the BullMQ worker in the same process (set RUN_WORKER=false when running `npm run worker` separately)
if (process.env.RUN_WORKER !== "false") startWorker();
