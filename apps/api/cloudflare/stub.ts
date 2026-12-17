// Stand-ins for Node-only packages that never run on Cloudflare Workers.
// The Worker runs without REDIS_URL, so BullMQ / ioredis are never constructed,
// and configuration comes from Worker variables instead of a .env file (dotenv).
export class Queue {}
export class Worker {}
export default class IORedis {}
