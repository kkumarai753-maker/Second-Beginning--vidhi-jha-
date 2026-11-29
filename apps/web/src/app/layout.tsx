import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/mulish";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Second Beginning — A Community for Women 50+ in Nagpur",
    template: "%s · Second Beginning",
  },
  description:
    "Second Beginning Welfare Foundation is a vibrant community for women aged 50+ in Nagpur to connect, learn, inspire and celebrate life together.",
  openGraph: {
    title: "Second Beginning — Your best chapter begins here",
    description: "A community for women 50+ in Nagpur. Connect · Learn · Inspire · Celebrate.",
    images: ["/images/core-committee-award.jpg"],
    locale: "en_IN",
    type: "website",
  },
};

// Client-review preview stays out of search engines until launch is approved (set NEXT_PUBLIC_ALLOW_INDEXING=true).
if (process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "true") metadata.robots = { index: false, follow: false };

export const viewport: Viewport = { themeColor: "#3c1854" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
