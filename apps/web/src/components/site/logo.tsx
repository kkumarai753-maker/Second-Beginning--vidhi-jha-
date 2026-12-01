/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Image from "./smart-image";
import { cn } from "@/lib/utils";
import type { SiteContent } from "@/lib/content";

export const DEFAULT_LOGO = "/brand/sb-mark.svg";
const isBrandMark = (url?: string) => !url || url.startsWith("/brand/");
const isDefaultName = (name: string) => name.trim().toLowerCase() === "second beginning";

/**
 * Site logo. The official SB mark + "SECOND BEGINNING" wordmark come as vector files (sharp at any size);
 * tone="light" uses the white version for dark backgrounds (video, footer). If a different logo or name is
 * set in Admin → Branding, that one is shown instead.
 */
export function Logo({
  brand,
  tone = "dark",
  variant = "inline",
  className,
}: {
  brand: SiteContent["brand"];
  tone?: "dark" | "light";
  variant?: "inline" | "stacked";
  className?: string;
}) {
  const light = tone === "light";
  const shadow = light ? "[filter:drop-shadow(0_1px_8px_rgba(0,0,0,0.35))]" : "";

  if (isBrandMark(brand.logoUrl) && isDefaultName(brand.name)) {
    if (variant === "stacked")
      return (
        <Link href="/" aria-label={`${brand.name} — home`} className={cn("block w-fit rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", className)}>
          <img src={light ? "/brand/sb-logo-white.svg" : "/brand/sb-logo.svg"} alt={brand.name} width={309} height={262} className={cn("h-auto w-52 sm:w-60", shadow)} />
        </Link>
      );
    return (
      <Link href="/" aria-label={`${brand.name} — home`} className={cn("flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:gap-3", className)}>
        <img src={light ? "/brand/sb-mark-white.svg" : "/brand/sb-mark.svg"} alt="" width={211} height={164} className={cn("h-11 w-auto shrink-0 sm:h-[3.25rem]", shadow)} />
        <img src={light ? "/brand/sb-wordmark-white.svg" : "/brand/sb-wordmark.svg"} alt={brand.name} width={289} height={68} className={cn("h-8 w-auto min-w-0 sm:h-10", shadow)} />
      </Link>
    );
  }

  // A custom logo / name set from the admin panel
  return (
    <Link href="/" className={cn("flex items-center gap-3 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", className)}>
      {isBrandMark(brand.logoUrl) ? (
        <img src={light ? "/brand/sb-mark-white.svg" : "/brand/sb-mark.svg"} alt="" width={211} height={164} className={cn("h-11 w-auto shrink-0 sm:h-[3.25rem]", shadow)} />
      ) : (
        <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-white shadow-[0_4px_16px_-4px_rgba(0,0,0,0.28)] ring-1 ring-black/5 sm:size-14">
          <Image src={brand.logoUrl} alt="" width={52} height={52} priority className="max-h-[85%] w-auto object-contain" />
        </span>
      )}
      <span className="flex min-w-0 flex-col leading-tight">
        <span className={cn("truncate font-serif text-[1.15rem] font-semibold sm:text-[1.4rem]", light ? "text-white [text-shadow:0_1px_10px_rgba(0,0,0,0.35)]" : "text-primary")}>
          {brand.name}
        </span>
        {brand.subtitle && (
          <span
            className={cn(
              "truncate text-[0.6rem] font-extrabold tracking-[0.14em] uppercase sm:text-[0.68rem] sm:tracking-[0.18em]",
              light ? "text-lavender-200 [text-shadow:0_1px_8px_rgba(0,0,0,0.35)]" : "text-forest-800",
            )}
          >
            {brand.subtitle}
          </span>
        )}
      </span>
    </Link>
  );
}
