// Cloudflare Workers build settings (OpenNext adapter).
// Pages read live data from the API with `cache: "no-store"`, so the
// read-only static-assets cache is enough: prerendered pages are served
// from Workers static assets, everything else renders on each request.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
