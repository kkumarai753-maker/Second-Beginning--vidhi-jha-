"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Mail, MessageCircle, Type } from "lucide-react";
import { Logo } from "./logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { NAV } from "@/lib/content";
import { cn, waUrl } from "@/lib/utils";
import type { Settings } from "@/lib/api";
import type { SiteContent } from "@/lib/content";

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
      className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 font-bold text-white/90 hover:bg-white/10 cursor-pointer"
    >
      <Type className="size-4" aria-hidden />
      {large ? "Normal text" : "Bigger text"}
    </button>
  );
}

export function SiteHeader({ settings, brand }: { settings: Settings; brand: SiteContent["brand"] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  React.useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <div className="bg-plum-900 text-[0.85rem] text-lavender-100">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1">
          <p className="py-2">
            {brand.topBarText}
            {settings.darpan && <span className="hidden sm:inline"> · NGO DARPAN {settings.darpan}</span>} · {brand.city}
          </p>
          <div className="hidden items-center gap-2 md:flex">
            <a href={`mailto:${settings.email}`} className="inline-flex h-11 items-center gap-2 rounded-full px-3 font-semibold hover:bg-white/10">
              <Mail className="size-4" aria-hidden />
              {settings.email}
            </a>
            <TextSizeToggle />
          </div>
        </div>
      </div>

      <header
        className={cn(
          "sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow supports-[backdrop-filter]:bg-white/80",
          scrolled ? "shadow-[0_6px_24px_-12px_rgba(60,24,84,0.25)]" : "shadow-none",
        )}
      >
        <div className="container-page flex h-20 items-center justify-between gap-6">
          <Logo brand={brand} />
          <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={isActive(n.href) ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-2.5 font-bold whitespace-nowrap text-foreground/85 transition hover:text-primary",
                  isActive(n.href) && "text-primary after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-forest-800",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button asChild className="hidden sm:inline-flex">
              <Link href="/join">Become a Member</Link>
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Open menu">
                  <Menu className="size-6" />
                </Button>
              </DialogTrigger>
              <DialogContent side="right">
                <DialogTitle className="sr-only">Menu</DialogTitle>
                <Logo brand={brand} className="pr-12" />
                <nav aria-label="Mobile" className="flex flex-col gap-1">
                  {NAV.map((n) => (
                    <Link
                      key={n.href}
                      href={n.href}
                      className={cn("rounded-xl px-4 py-3 text-lg font-bold hover:bg-secondary", isActive(n.href) && "bg-secondary text-primary")}
                    >
                      {n.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto flex flex-col gap-3">
                  <Button asChild size="lg">
                    <Link href="/join">Become a Member</Link>
                  </Button>
                  <Button asChild size="lg" variant="whatsapp">
                    <a href={waUrl(settings.whatsappNumber, "Namaste! I'd like to know more about Second Beginning.")} target="_blank" rel="noopener">
                      <MessageCircle /> Chat on WhatsApp
                    </a>
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>
    </>
  );
}
