import { cn } from "@/lib/utils";
import { Reveal } from "./motion";

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "center",
  tone = "light",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  text?: React.ReactNode;
  align?: "center" | "left";
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <Reveal className={cn("flex max-w-3xl flex-col gap-4", align === "center" && "mx-auto items-center text-center", className)}>
      <p className={cn("eyebrow flex items-center gap-3", tone === "dark" ? "text-lavender-300" : "text-forest-800")}>
        <span aria-hidden className={cn("h-px w-8", tone === "dark" ? "bg-lavender-300" : "bg-forest-800")} />
        {eyebrow}
      </p>
      <h2 className={cn("text-4xl leading-[1.12] font-semibold sm:text-5xl", tone === "dark" ? "text-white" : "text-primary")}>{title}</h2>
      {text && <p className={cn("text-lg", tone === "dark" ? "text-lavender-100" : "text-muted-foreground")}>{text}</p>}
    </Reveal>
  );
}
