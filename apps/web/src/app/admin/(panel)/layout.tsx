"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Briefcase, CalendarDays, ExternalLink, FileText, ImageIcon, Images, LayoutDashboard, LayoutList, LogOut, Menu, MessageSquareQuote, Palette, Settings, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { adminApi } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

const NAV_GROUPS = [
  { title: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "People",
    items: [
      { href: "/admin/enquiries", label: "Members & Enquiries", icon: Users },
      { href: "/admin/team", label: "Founder, Team & Stories", icon: MessageSquareQuote },
      { href: "/admin/careers", label: "Careers & applicants", icon: Briefcase },
    ],
  },
  {
    title: "Website",
    items: [
      { href: "/admin/editor", label: "Website editor", icon: FileText },
      { href: "/admin/branding", label: "Branding & colours", icon: Palette },
      { href: "/admin/layout-editor", label: "Homepage layout", icon: LayoutList },
      { href: "/admin/events", label: "Events", icon: CalendarDays },
      { href: "/admin/gallery", label: "Gallery", icon: Images },
      { href: "/admin/media", label: "Media library", icon: ImageIcon },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/settings", label: "Contact & settings", icon: Settings },
      { href: "/admin/account", label: "Account & admins", icon: ShieldCheck },
    ],
  },
];

function NavLinks({ pathname }: { pathname: string }) {
  return (
    <nav className="flex flex-col gap-5" aria-label="Admin">
      {NAV_GROUPS.map((g) => (
        <div key={g.title} className="flex flex-col gap-0.5">
          <p className="px-4 pb-1 text-[0.7rem] font-extrabold tracking-[0.16em] text-lavender-300/80 uppercase">{g.title}</p>
          {g.items.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-4 py-2.5 font-bold transition",
                  active ? "bg-white text-primary shadow-sm" : "text-lavender-100 hover:bg-white/10",
                )}
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [me, setMe] = React.useState<{ name: string; email: string } | null>(null);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    adminApi<{ name: string; email: string }>("/me").then(setMe).catch(() => undefined);
  }, []);
  React.useEffect(() => setOpen(false), [pathname]);

  async function logout() {
    await adminApi("/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
  }

  const sidebar = (
    <div className="flex h-full flex-col gap-8">
      <Link href="/admin" className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-full bg-white">
          <Image src="/brand/sb-mark.svg" alt="" width={46} height={36} unoptimized />
        </span>
        <span className="leading-tight">
          <span className="block font-serif text-lg font-semibold text-white">Second Beginning</span>
          <span className="text-xs font-bold tracking-widest text-lavender-300">ADMIN PANEL</span>
        </span>
      </Link>
      <NavLinks pathname={pathname} />
      <div className="mt-auto flex flex-col gap-2">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 font-bold text-lavender-100 hover:bg-white/10">
          <ExternalLink className="size-5" aria-hidden /> View website
        </a>
        <button type="button" onClick={logout} className="flex items-center gap-3 rounded-xl px-4 py-3 text-left font-bold text-lavender-100 hover:bg-white/10 cursor-pointer">
          <LogOut className="size-5" aria-hidden /> Sign out
        </button>
        {me && <p className="truncate px-4 pt-2 text-sm text-lavender-300">{me.email}</p>}
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#f5f4f1] lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto bg-plum-900 p-5 lg:block">{sidebar}</aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-white/90 px-4 backdrop-blur lg:hidden">
          <span className="font-serif text-lg font-semibold text-primary">Admin</span>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open admin menu">
                <Menu />
              </Button>
            </DialogTrigger>
            <DialogContent side="right" className="overflow-y-auto bg-plum-900">
              <DialogTitle className="sr-only">Admin menu</DialogTitle>
              {sidebar}
            </DialogContent>
          </Dialog>
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
