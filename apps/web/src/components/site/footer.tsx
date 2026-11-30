import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Logo } from "./logo";
import { NAV, ORG, type SiteContent } from "@/lib/content";
import { waUrl } from "@/lib/utils";
import type { Settings } from "@/lib/api";

export function SiteFooter({ settings, content }: { settings: Settings; content: SiteContent }) {
  const { brand } = content;
  const socials = [
    { label: "Instagram", href: settings.instagram },
    { label: "Facebook", href: settings.facebook },
    { label: "YouTube", href: settings.youtube },
  ].filter((s) => s.href);

  return (
    <footer className="bg-plum-950 text-lavender-100">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="flex flex-col gap-5">
          <Logo brand={brand} tone="light" />
          <p className="max-w-sm text-lavender-100/85">{brand.about}</p>
          <p className="font-serif text-xl text-white italic">“{brand.hinglish}”</p>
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
            <a href={`tel:${settings.phone}`} className="flex items-center gap-3 hover:text-white">
              <Phone className="size-5 shrink-0 text-lavender-300" aria-hidden />
              {settings.phone}
            </a>
          )}
          <a
            href={waUrl(settings.whatsappNumber, "Namaste! I'd like to know more about Second Beginning.")}
            target="_blank"
            rel="noopener"
            className="flex items-center gap-3 hover:text-white"
          >
            <MessageCircle className="size-5 shrink-0 text-lavender-300" aria-hidden />
            Chat on WhatsApp
          </a>
          {socials.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold hover:bg-white/10">
                  {s.label}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <p className="font-bold text-white">Registration</p>
          <p>Registered under Section 8 of the Companies Act, 2013 (not-for-profit)</p>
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
          <p>{content.footer.note}</p>
        </div>
      </div>
    </footer>
  );
}
