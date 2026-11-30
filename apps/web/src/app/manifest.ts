import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Second Beginning — Women 50+ Community, Nagpur",
    short_name: "Second Beginning",
    description: "Connect · Learn · Inspire · Celebrate — a community for women 50+ in Nagpur.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fbf8f3",
    theme_color: "#3c1854",
    lang: "en-IN",
    categories: ["social", "lifestyle", "education"],
    icons: [
      { src: "/app-icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Become a Member", url: "/join", icons: [{ src: "/app-icons/icon-192.png", sizes: "192x192" }] },
      { name: "Upcoming events", url: "/events", icons: [{ src: "/app-icons/icon-192.png", sizes: "192x192" }] },
      { name: "Careers", url: "/careers", icons: [{ src: "/app-icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
