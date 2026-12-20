import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000");

const nextConfig: NextConfig = {
  // Browser calls /api/* on the same domain; Next forwards them to the Express API.
  async rewrites() {
    return API_URL ? [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }] : [];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 90] },
  poweredByHeader: false,
};

export default nextConfig;
