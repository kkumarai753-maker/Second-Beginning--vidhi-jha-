import Link from "next/link";
import Image from "./smart-image";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/lib/content";

export function Logo({ brand, tone = "dark", className }: { brand: SiteContent["brand"]; tone?: "dark" | "light"; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-3 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", className)}>
      <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-white shadow-[0_4px_16px_-4px_rgba(0,0,0,0.28)] ring-1 ring-black/5 sm:size-14">
        <Image src={brand.logoUrl || "/images/logo-mark.png"} alt="" width={52} height={52} priority className="max-h-[85%] w-auto object-contain" />
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className={cn("truncate font-serif text-[1.15rem] font-semibold sm:text-[1.4rem]", tone === "dark" ? "text-forest-800" : "text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.35)]")}>
          {brand.name}
        </span>
        {brand.subtitle && (
          <span
            className={cn(
              "truncate text-[0.6rem] font-extrabold tracking-[0.14em] uppercase sm:text-[0.68rem] sm:tracking-[0.18em]",
              tone === "dark" ? "text-plum-700" : "text-lavender-200 [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]",
            )}
          >
            {brand.subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}
