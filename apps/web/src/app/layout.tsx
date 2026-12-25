import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/mulish";
import "./globals.css";
import { Toaster } from "sonner";
import { PwaRegister } from "@/components/pwa/pwa-register";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Second Beginning — A Community for Women 50+ in Nagpur",
    template: "%s · Second Beginning",
  },
  description:
    "Second Beginning is a women-led social empowerment initiative in Nagpur, Maharashtra, for women aged 50+. Every woman deserves the opportunity to rediscover herself, pursue her dreams and celebrate life at every age.",
  openGraph: {
    title: "Second Beginning — Your best chapter begins here",
    description: "A community for women 50+ in Nagpur. Connect · Learn · Inspire · Celebrate.",
    images: ["/images/core-committee-award.jpg"],
    locale: "en_IN",
    type: "website",
  },
  applicationName: "Second Beginning",
  appleWebApp: { capable: true, title: "Second Beginning", statusBarStyle: "default" },
  icons: { apple: "/app-icons/apple-touch-icon.png" },
  formatDetection: { telephone: true },
};

// Client-review preview stays out of search engines until launch is approved (set NEXT_PUBLIC_ALLOW_INDEXING=true).
if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "true") metadata.robots = { index: false, follow: false };

export const viewport: Viewport = { themeColor: "#0c1c38" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-center" richColors />
        <PwaRegister />
      </body>
    </html>
  );
}
