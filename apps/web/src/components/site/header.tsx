"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, CalendarDays, ChevronRight, HeartHandshake, Home, Images, Info, LayoutGrid, Mail, Newspaper, Sparkles, Type } from "lucide-react";
import { Logo } from "./logo";
import { SocialIcons } from "./social-icons";
import { InstallAppButton } from "@/components/pwa/install-button";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NAV } from "@/lib/content";
import { cn, waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";
import type { Settings } from "@/lib/api";
import type { SiteContent } from "@/lib/content";
import { CallIcon, WaIcon } from "@/components/site/brand-icons";

const NAV_META: Record<string, { icon: React.ElementType; hint: string }> = {
  "/": { icon: Home, hint: "Start here" },
  "/about": { icon: Info, hint: "Our story & team" },
  "/activities": { icon: Sparkles, hint: "Monthly programmes" },
  "/events": { icon: CalendarDays, hint: "Upcoming meet-ups" },
  "/gallery": { icon: Images, hint: "Photos & moments" },
  "/news": { icon: Newspaper, hint: "Press & stories" },
  "/careers": { icon: Briefcase, hint: "Jobs & volunteering" },
  "/contact": { icon: Mail, hint: "Address & enquiry" },
};

export const telHref = (phone?: string) => (phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : "");

function TextSizeToggle() {
  const [large, setLarge] = React.useState(false);
  React.useEffect(() => {
    try {
      const v = localStorage.getItem("sb-text") === "large";
      setLarge(v);
      document.documentElement.dataset.text = v ? "large" : "";
    } catch {}
  }, []);
  const toggle = () => {
    const v = !large;
    setLarge(v);
    document.documentElement.dataset.text = v ? "large" : "";
    try {
      localStorage.setItem("sb-text", v ? "large" : "normal");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={large}
      className="inline-flex h-12 w-fit items-center gap-2 rounded-full border border-primary/20 px-5 font-bold text-primary transition hover:bg-lavender-50 cursor-pointer"
    >
      <Type className="size-5" aria-hidden />
      {large ? "Normal text size" : "Bigger text"}
    </button>
  );
}

export function SiteHeader({ settings, brand }: { settings: Settings; brand: SiteContent["brand"] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  React.useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  // Over the home video the header is see-through with light text; elsewhere it is see-through over the light page hero.
  const light = pathname === "/" && !scrolled;
  const tel = telHref(settings.phone);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        scrolled
          ? "bg-white/85 shadow-[0_8px_30px_-14px_rgba(12,28,56,0.35)] backdrop-blur-md supports-[backdrop-filter]:bg-white/75"
          : light
            ? "bg-gradient-to-b from-plum-950/55 to-transparent"
            : "bg-transparent",
      )}
    >
      <div className="container-page flex h-20 items-center justify-between gap-3 lg:h-24">
        <Logo brand={brand} tone={light ? "light" : "dark"} className="min-w-0" />

        <div className="flex shrink-0 items-center gap-2">
          {tel && (
            <a
              href={tel}
              aria-label={`Call us at ${settings.phone}`}
              className={cn(
                "hidden h-11 items-center gap-2 rounded-full px-3 font-bold transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 sm:inline-flex lg:px-4",
                light ? "bg-white/15 text-white ring-1 ring-white/30 backdrop-blur hover:bg-white/25" : "bg-forest-800/10 text-forest-800 hover:bg-forest-800/15",
              )}
            >
              <CallIcon className="size-7" />
              <span className="hidden lg:inline">{settings.phone}</span>
            </a>
          )}
          <Button asChild className={cn("hidden md:inline-flex", light && "bg-accent text-accent-foreground shadow-[0_8px_24px_-10px_rgba(0,0,0,0.5)] hover:bg-accent/90")}>
            <Link href="/join">Become a Member</Link>
          </Button>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-full px-3 font-bold transition cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 sm:px-4",
                  light ? "bg-white text-primary hover:bg-lavender-100" : "bg-primary text-primary-foreground hover:bg-primary/90",
                )}
              >
                <LayoutGrid className="size-5" aria-hidden />
                <span className="hidden sm:inline">Menu</span>
              </button>
            </DialogTrigger>

            <DialogContent side="top" aria-describedby="menu-desc">
              <div className="container-page flex flex-col gap-7 pt-5 pb-8 lg:pt-7 lg:pb-10">
                <div className="flex items-center justify-between gap-4 pr-14">
                  <Logo brand={brand} />
                </div>
                <DialogTitle className="sr-only">Menu</DialogTitle>
                <DialogDescription id="menu-desc" className="sr-only">
                  All pages, quick contact and app options
                </DialogDescription>

                <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
                  <nav aria-label="Main" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {NAV.map((n) => {
                      const meta = NAV_META[n.href] ?? { icon: ChevronRight, hint: "" };
                      const Icon = meta.icon;
                      const active = isActive(n.href);
                      return (
                        <Link
                          key={n.href}
                          href={n.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "group flex min-h-28 flex-col justify-between gap-3 rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60",
                            active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-lavender-50/60",
                          )}
                        >
                          <span className={cn("grid size-10 place-items-center rounded-full", active ? "bg-white/15" : "bg-white text-forest-800 shadow-sm")}>
                            <Icon className="size-5" aria-hidden />
                          </span>
                          <span className="flex flex-col">
                            <span className="text-lg leading-tight font-bold">{n.label}</span>
                            <span className={cn("text-sm", active ? "text-lavender-100" : "text-muted-foreground")}>{meta.hint}</span>
                          </span>
                        </Link>
                      );
                    })}
                    <Link
                      href="/join"
                      className="flex min-h-28 flex-col justify-between gap-3 rounded-2xl bg-forest-800 p-4 text-white transition hover:-translate-y-0.5 hover:shadow-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
                    >
                      <span className="grid size-10 place-items-center rounded-full bg-white/15">
                        <HeartHandshake className="size-5" aria-hidden />
                      </span>
                      <span className="flex flex-col">
                        <span className="text-lg leading-tight font-bold">Become a Member</span>
                        <span className="text-sm text-forest-100">Join the community</span>
                      </span>
                    </Link>
                  </nav>

                  <div className="flex flex-col gap-5 rounded-2xl bg-lavender-50 p-5">
                    <p className="eyebrow text-forest-800">Talk to us</p>
                    <div className="grid gap-2.5">
                      {tel && (
                        <Button asChild size="lg" className="justify-start">
                          <a href={tel}>
                            <CallIcon className="ring-2 ring-white/90" /> Call {settings.phone}
                          </a>
                        </Button>
                      )}
                      <Button asChild size="lg" variant="whatsapp" className="justify-start">
                        <a href={waUrl(settings.whatsappNumber, QUICK_MESSAGES.general)} target="_blank" rel="noopener">
                          <WaIcon className="ring-2 ring-white/90" /> Chat on WhatsApp
                        </a>
                      </Button>
                      {settings.email && (
                        <Button asChild size="lg" variant="outline" className="justify-start">
                          <a href={`mailto:${settings.email}`} className="truncate">
                            <Mail /> {settings.email}
                          </a>
                        </Button>
                      )}
                    </div>
                    <SocialIcons settings={settings} size="sm" />
                    <div className="flex flex-wrap items-start gap-3 border-t border-primary/10 pt-5">
                      <InstallAppButton />
                      <TextSizeToggle />
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
