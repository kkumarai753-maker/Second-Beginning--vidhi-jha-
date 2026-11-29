import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-3 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50", className)}>
      <span className={cn("grid size-12 shrink-0 sm:size-14 place-items-center rounded-full", tone === "light" && "bg-white")}>
        <Image src="/images/logo-mark.png" alt="" width={48} height={52} priority />
      </span>
      <span className="flex flex-col leading-tight">
        <span className={cn("font-serif text-[1.2rem] font-semibold whitespace-nowrap sm:text-[1.4rem]", tone === "dark" ? "text-forest-800" : "text-white")}>Second Beginning</span>
        <span className={cn("text-[0.62rem] font-extrabold tracking-[0.16em] whitespace-nowrap sm:text-[0.68rem] sm:tracking-[0.18em]", tone === "dark" ? "text-plum-700" : "text-lavender-300")}>
          WELFARE FOUNDATION
        </span>
      </span>
    </Link>
  );
}
