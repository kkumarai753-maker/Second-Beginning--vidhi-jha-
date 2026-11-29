import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000");

const nextConfig: NextConfig = {
  // Browser calls /api/* on the same domain; Next forwards them to the Express API.
  async rewrites() {
    return API_URL ? [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }] : [];
  },
  images: { formats: ["image/avif", "image/webp"] },
  poweredByHeader: false,
};

export default nextConfig;
