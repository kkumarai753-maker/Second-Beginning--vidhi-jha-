import * as React from "react";
import Image from "@/components/site/smart-image";
import Link from "next/link";
import { ArrowRight, Check, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, RevealItem, Stagger } from "./motion";
import { SectionHeading } from "./section-heading";
import { iconFor, type IconItem, type SiteContent } from "@/lib/content";
import { cn, waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";
import type { TeamMember, Testimonial } from "@/lib/api";
import { WaIcon } from "@/components/site/brand-icons";

export function ActivitiesGrid({ items, detailed = false }: { items: IconItem[]; detailed?: boolean }) {
  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" gap={0.05}>
      {items.map(({ title, text, icon }, i) => {
        const Icon = iconFor(icon);
        return (
        <RevealItem
          key={`${title}-${i}`}
          className="group flex flex-col gap-3 rounded-2xl border bg-white p-5 transition hover:-translate-y-1 hover:border-lavender-300 hover:shadow-[0_18px_30px_-20px_rgba(12,28,56,0.45)]"
        >
          <span className="grid size-12 place-items-center rounded-full bg-forest-800 text-white transition group-hover:bg-primary">
            <Icon className="size-6" aria-hidden />
          </span>
          <h3 className="font-sans text-lg leading-snug font-extrabold">{title}</h3>
          {detailed && <p className="text-[0.95rem] text-muted-foreground">{text}</p>}
        </RevealItem>
        );
      })}
    </Stagger>
  );
}

export function WhyJoin({ section }: { section: SiteContent["whyJoin"] }) {
  return (
    <section className="relative overflow-hidden bg-primary py-24 text-white">
      <Image src="/brand/sb-mark-white.svg" alt="" width={560} height={435} unoptimized aria-hidden className="pointer-events-none absolute -right-20 -bottom-20 opacity-[0.08]" />
      <div className="container-page relative flex flex-col gap-14">
        <SectionHeading tone="dark" eyebrow={section.eyebrow} title={section.title} />
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {section.items.map(({ title, text, icon }, i) => {
            const Icon = iconFor(icon);
            return (
            <RevealItem key={`${title}-${i}`} className="flex flex-col gap-4 rounded-3xl bg-white/[0.07] p-6 ring-1 ring-white/10 backdrop-blur-sm transition hover:bg-white/[0.12]">
              <span className="grid size-12 place-items-center rounded-full bg-lavender-300 text-plum-900">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="text-2xl leading-tight font-semibold">{title}</h3>
              <p className="text-lavender-100">{text}</p>
            </RevealItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}

export function Benefits({ items }: { items: string[] }) {
  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((b, i) => (
        <RevealItem key={`${b}-${i}`} className="flex items-center gap-4 rounded-2xl border bg-white p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-100 text-forest-800">
            <Check className="size-5" aria-hidden />
          </span>
          <span className="text-lg font-bold">{b}</span>
        </RevealItem>
      ))}
    </Stagger>
  );
}

export function JoinSteps({ fee, title, steps }: { fee?: string; title: string; steps: { title: string; text: string }[] }) {
  return (
    <div className="flex flex-col gap-8 rounded-[2rem] bg-lavender-100 p-8 sm:p-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-3xl font-semibold text-primary sm:text-4xl">{title}</h3>
        {fee && <p className="rounded-full bg-white px-5 py-2 font-bold text-primary">Membership fee: {fee}</p>}
      </div>
      <Stagger className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <RevealItem key={`${s.title}-${i}`} className="relative flex flex-col gap-2">
            <span className="font-serif text-5xl font-semibold text-forest-800">{String(i + 1).padStart(2, "0")}</span>
            <span className="text-xl font-extrabold">{s.title}</span>
            <span className="text-muted-foreground">{s.text}</span>
          </RevealItem>
        ))}
      </Stagger>
      <div>
        <Button asChild size="lg">
          <Link href="/join">
            Start now <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

const GROUP_ROLES = ["Core Committee", "Honour Member"];
const isFounder = (m: TeamMember) => m.order === 1 || /founder/i.test(m.role);
const GAP_REM = 1.5;

function MemberPhoto({ m, size }: { m: TeamMember; size: "lg" | "md" }) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full bg-lavender-100 ring-4 ring-offset-4",
        size === "lg" ? "size-40 ring-lavender-300" : "size-32 ring-lavender-200",
      )}
    >
      {m.photoUrl ? (
        <Image src={m.photoUrl} alt={m.name} fill sizes={size === "lg" ? "160px" : "128px"} className="object-cover object-top" />
      ) : (
        <span className="grid size-full place-items-center font-serif text-4xl font-semibold text-primary">{initials(m.name)}</span>
      )}
    </div>
  );
}

function MemberCard({ m, founder = false, tick }: { m: TeamMember; founder?: boolean; tick?: "sm" | "md" }) {
  return (
    <RevealItem
      className={cn(
        "relative flex w-full flex-col items-center gap-4 rounded-3xl border bg-white p-6 text-center shadow-[0_10px_40px_-28px_rgba(12,28,56,0.45)] lg:p-7",
        founder && "max-w-sm border-lavender-300 p-8",
        // short vertical line from the row's connector down to this card (desktop chart)
        tick === "sm" && "sm:before:absolute sm:before:-top-8 sm:before:left-1/2 sm:before:h-8 sm:before:w-0.5 sm:before:-translate-x-1/2 sm:before:bg-forest-800/35",
        tick === "md" && "md:before:absolute md:before:-top-8 md:before:left-1/2 md:before:h-8 md:before:w-0.5 md:before:-translate-x-1/2 md:before:bg-forest-800/35",
      )}
    >
      <MemberPhoto m={m} size={founder ? "lg" : "md"} />
      <div className="flex flex-col gap-1">
        <h3 className={cn("font-semibold text-balance", founder ? "text-3xl" : "text-2xl")}>{m.name}</h3>
        <p className="font-bold text-forest-800">{m.role}</p>
      </div>
      {m.bio && <p className="text-pretty text-muted-foreground">{m.bio}</p>}
    </RevealItem>
  );
}

function Connector({ className }: { className?: string }) {
  return <span aria-hidden className={cn("block h-8 w-0.5 bg-forest-800/35", className)} />;
}

/** One row of the core-team chart, with the bracket line joining the members (like the client’s diagram). */
function ChartRow({ people }: { people: TeamMember[] }) {
  const n = people.length;
  const inset = `calc((100% - ${(n - 1) * GAP_REM}rem) / ${2 * n})`;
  return (
    <Stagger
      className={cn(
        "relative grid w-full",
        n === 1 && "max-w-sm",
        n === 2 && "max-w-3xl gap-6 sm:grid-cols-2 sm:pt-8",
        n >= 3 && "max-w-5xl gap-6 md:grid-cols-3 md:pt-8",
      )}
    >
      {(n === 2 || n === 3) && (
        <span aria-hidden className={cn("absolute top-0 hidden h-0.5 bg-forest-800/35", n === 2 ? "sm:block" : "md:block")} style={{ left: inset, right: inset }} />
      )}
      {people.map((m) => (
        <MemberCard key={m.id} m={m} tick={n === 2 ? "sm" : n === 3 ? "md" : undefined} />
      ))}
    </Stagger>
  );
}

/**
 * Team chart: Founder & Director on top, then the Core Team — first row (order 2–9) and second row (order 10+),
 * then the Core Committee / Honour Members lists. Rows are set in Admin → Team ("Position in team chart").
 */
export function TeamGrid({ team }: { team: TeamMember[] }) {
  const founders = team.filter(isFounder);
  const core = team.filter((m) => !isFounder(m) && !GROUP_ROLES.includes(m.role));
  const rows = [core.filter((m) => (m.order ?? 0) < 10), core.filter((m) => (m.order ?? 0) >= 10)].filter((r) => r.length);
  const groups = GROUP_ROLES.map((role) => ({ role, people: team.filter((m) => m.role === role) })).filter((g) => g.people.length);
  return (
    <div className="flex flex-col gap-14">
      <div className="flex flex-col items-center">
        {founders.length > 0 && (
          <Stagger className="flex w-full flex-wrap justify-center gap-6">
            {founders.map((m) => (
              <MemberCard key={m.id} m={m} founder />
            ))}
          </Stagger>
        )}
        {rows.length > 0 && (
          <>
            {founders.length > 0 && <Connector />}
            <span className="rounded-full bg-primary px-5 py-2 text-sm font-extrabold tracking-[0.16em] text-primary-foreground uppercase">Core Team</span>
            {rows.map((row, i) => (
              <React.Fragment key={i}>
                <Connector />
                <ChartRow people={row} />
              </React.Fragment>
            ))}
          </>
        )}
      </div>
      {groups.map((g) => (
        <Reveal key={g.role} className="flex flex-col items-center gap-5">
          <h3 className="eyebrow text-plum-700">{g.role === "Core Committee" ? "Core committee" : "Honour members"}</h3>
          <ul className="flex max-w-4xl flex-wrap justify-center gap-3">
            {g.people.map((m) => (
              <li key={m.id} className="flex items-center gap-3 rounded-full border bg-white py-2 pr-5 pl-2 font-bold">
                <span className="grid size-10 place-items-center rounded-full bg-lavender-100 font-serif text-primary">{initials(m.name)}</span>
                {m.name}
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </div>
  );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section className="py-24">
      <div className="container-page flex flex-col gap-12">
        <SectionHeading eyebrow="Member stories" title="In their own words" />
        <Stagger className="grid gap-6 md:grid-cols-3">
          {items.slice(0, 6).map((t) => (
            <RevealItem key={t.id} className="flex flex-col gap-4 rounded-3xl border bg-white p-8">
              <Quote className="size-9 text-lavender-300" aria-hidden />
              <p className="text-lg">{t.quote}</p>
              <p className="mt-auto font-extrabold text-primary">
                {t.name}
                {t.location && <span className="font-semibold text-muted-foreground">, {t.location}</span>}
              </p>
            </RevealItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function CtaBand({ whatsappNumber, cta }: { whatsappNumber: string; cta: SiteContent["cta"] }) {
  return (
    <section className="container-page py-24">
      <Reveal className="grid overflow-hidden rounded-[2rem] bg-plum-900 lg:grid-cols-2">
        <div className="relative min-h-72">
          <Image src={cta.image} alt="" fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-6 p-8 text-white sm:p-12">
          <h2 className="text-4xl leading-tight font-semibold sm:text-5xl">{cta.title}</h2>
          <p className="text-lg text-lavender-100">{cta.text}</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="light">
              <Link href="/join">
                Join Now <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="whatsapp">
              <a href={waUrl(whatsappNumber, QUICK_MESSAGES.join)} target="_blank" rel="noopener">
                <WaIcon className="ring-2 ring-white/90" /> WhatsApp
              </a>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text?: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-lavender-50">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-lavender-200/70 blur-3xl" />
      <div className="container-page relative grid items-center gap-10 pt-32 pb-16 md:pb-20 lg:grid-cols-[1.2fr_1fr] lg:pt-36">
        <Reveal className="flex flex-col gap-5">
          <p className="eyebrow text-forest-800">{eyebrow}</p>
          <h1 className="text-5xl leading-[1.06] font-semibold text-primary sm:text-6xl">{title}</h1>
          {text && <p className="max-w-2xl text-xl text-muted-foreground">{text}</p>}
        </Reveal>
        {image && (
          <Reveal delay={0.1} className="relative hidden aspect-[5/4] overflow-hidden rounded-t-[10rem] rounded-b-3xl lg:block">
            <Image src={image} alt="" fill priority sizes="480px" className="object-cover" />
          </Reveal>
        )}
      </div>
    </section>
  );
}
