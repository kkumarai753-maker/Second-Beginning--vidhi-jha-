// Standalone BullMQ worker process (run separately in production: `npm run worker`)
import { startWorker } from "./jobs/queue";

const w = startWorker();
if (!w) process.exit(1);
