import Link from "next/link";
import Image from "./smart-image";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/lib/content";

export function Logo({ brand, tone = "dark", className }: { brand: SiteContent["brand"]; tone?: "dark" | "light"; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-3 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", className)}>
      <span className={cn("relative grid size-12 shrink-0 place-items-center rounded-full sm:size-14", tone === "light" && "bg-white")}>
        <Image src={brand.logoUrl || "/images/logo-mark.png"} alt="" width={52} height={52} priority className="max-h-[85%] w-auto object-contain" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className={cn("font-serif text-[1.2rem] font-semibold whitespace-nowrap sm:text-[1.4rem]", tone === "dark" ? "text-forest-800" : "text-white")}>
          {brand.name}
        </span>
        {brand.subtitle && (
          <span
            className={cn(
              "text-[0.62rem] font-extrabold tracking-[0.16em] whitespace-nowrap uppercase sm:text-[0.68rem] sm:tracking-[0.18em]",
              tone === "dark" ? "text-plum-700" : "text-lavender-300",
            )}
          >
            {brand.subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}
