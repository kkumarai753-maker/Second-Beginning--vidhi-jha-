import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { Logo } from "./logo";
import { SocialIcons } from "./social-icons";
import { InstallAppButton } from "@/components/pwa/install-button";
import { NAV, ORG, type SiteContent } from "@/lib/content";
import { waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";
import type { Settings } from "@/lib/api";
import { CallIcon, WaIcon } from "@/components/site/brand-icons";

export function SiteFooter({ settings, content }: { settings: Settings; content: SiteContent }) {
  const { brand } = content;

  return (
    <footer className="bg-plum-800 text-lavender-100">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="flex flex-col gap-5">
          <Logo brand={brand} tone="light" variant="stacked" />
          <p className="max-w-sm text-lavender-100/85">{brand.about}</p>
          {brand.motto && <p className="font-serif text-lg text-lavender-300">{brand.motto}</p>}
          {/* the official logo already carries the tagline; show it only with a custom logo */}
          {brand.logoUrl && !brand.logoUrl.startsWith("/brand/") && brand.hinglish && <p className="font-serif text-xl text-white italic">“{brand.hinglish}”</p>}
          <div className="flex flex-col gap-3 pt-1">
            <p className="font-bold text-white">Follow us</p>
            <SocialIcons settings={settings} />
          </div>
          <InstallAppButton tone="light" className="pt-1" />
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-bold text-white">Explore</p>
          {[...NAV.slice(1), { href: "/join", label: "Become a Member" }].map((n) => (
            <Link key={n.href} href={n.href} className="w-fit py-1 hover:text-white hover:underline">
              {n.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-bold text-white">Reach us</p>
          <p className="flex gap-3">
            <MapPin className="mt-1 size-5 shrink-0 text-lavender-300" aria-hidden />
            <span>{settings.address}</span>
          </p>
          <a href={`mailto:${settings.email}`} className="flex items-center gap-3 break-all hover:text-white">
            <Mail className="size-5 shrink-0 text-lavender-300" aria-hidden />
            {settings.email}
          </a>
          {settings.phone && (
            <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-3 hover:text-white">
              <CallIcon className="size-5" />
              {settings.phone}
            </a>
          )}
          <a
            href={waUrl(settings.whatsappNumber, QUICK_MESSAGES.general)}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-3 hover:text-white"
          >
            <WaIcon className="size-5" />
            Chat on WhatsApp
          </a>
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-bold text-white">Registration</p>
          <p>Registered under Section 8 of the Companies Act, 2013 (non-profit organisation)</p>
          <p>
            CIN: <span className="font-semibold text-white">{settings.cin}</span>
          </p>
          <p>
            NGO DARPAN ID: <span className="font-semibold text-white">{settings.darpan}</span>
          </p>
          <p>Incorporated on {ORG.incorporated}</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-6 pb-24 text-sm text-lavender-100/75 sm:pb-6">
          <p>
            © {new Date().getFullYear()} {ORG.legalName}. All rights reserved.
          </p>
          {/* right padding keeps the credit clear of the floating WhatsApp / call buttons */}
          <p className="pr-20 sm:pr-24">
            {content.footer.note && <>{content.footer.note} · </>}
            Developed by <span className="font-semibold text-lavender-100">Sunrise Tech Origin</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
