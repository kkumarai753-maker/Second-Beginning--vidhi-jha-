import { cn, waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";
import type { Settings } from "@/lib/api";

/** Footer / menu social icons. An icon appears once its link is set in Admin → Contact & settings. */
export function socialLinks(settings: Settings) {
  return [
    { key: "facebook", label: "Facebook", icon: "/social/facebook.png", href: settings.facebook },
    { key: "instagram", label: "Instagram", icon: "/social/instagram.png", href: settings.instagram },
    { key: "youtube", label: "YouTube", icon: "/social/youtube.png", href: settings.youtube },
    {
      key: "whatsapp",
      label: settings.whatsappCommunity ? "WhatsApp community" : "WhatsApp",
      icon: "/social/whatsapp.png",
      href: settings.whatsappCommunity || (settings.whatsappNumber ? waUrl(settings.whatsappNumber, QUICK_MESSAGES.general) : ""),
    },
    { key: "gmail", label: "Email", icon: "/social/gmail.png", href: settings.email ? `mailto:${settings.email}` : "" },
  ].filter((s) => s.href);
}

export function SocialIcons({ settings, size = "md", className }: { settings: Settings; size?: "sm" | "md"; className?: string }) {
  const links = socialLinks(settings);
  if (!links.length) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-3", className)} aria-label="Social media">
      {links.map((s) => (
        <li key={s.key}>
          <a
            href={s.href}
            target={s.href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener"
            aria-label={s.label}
            title={s.label}
            className={cn(
              "grid place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/10 transition hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/60 outline-none",
              size === "md" ? "size-12" : "size-11",
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.icon} alt="" width={48} height={48} className="size-full rounded-full" />
          </a>
        </li>
      ))}
    </ul>
  );
}
