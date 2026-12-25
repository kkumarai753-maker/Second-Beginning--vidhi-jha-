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
    .replace(/^(mrs|mr|ms|miss|dr|smt|shri)\.?\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

/** Team groups shown under the founder section, in this order. Set in Admin → Team & stories. */
export const TEAM_GROUPS = [
  { role: "Core Committee", title: "Core Committee Members" },
  { role: "Executive Committee", title: "Executive Committee Members" },
] as const;

function MemberPhoto({ m, size }: { m: TeamMember; size: "lg" | "md" }) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full bg-lavender-100 ring-4 ring-offset-4",
        size === "lg" ? "size-32 ring-lavender-300" : "size-24 ring-lavender-200",
      )}
    >
      {m.photoUrl ? (
        <Image src={m.photoUrl} alt={m.name} fill sizes={size === "lg" ? "128px" : "96px"} className="object-cover object-top" />
      ) : (
        <span className={cn("grid size-full place-items-center font-serif font-semibold text-primary", size === "lg" ? "text-4xl" : "text-3xl")}>
          {initials(m.name)}
        </span>
      )}
    </div>
  );
}

function MemberCard({ m, size }: { m: TeamMember; size: "lg" | "md" }) {
  return (
    <RevealItem
      className={cn(
        "flex w-full flex-col items-center gap-4 rounded-3xl border bg-white p-6 text-center shadow-[0_10px_40px_-28px_rgba(12,28,56,0.45)]",
        // fixed card widths so an incomplete last row sits in the middle
        size === "lg" ? "sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] xl:w-[calc((100%-4.5rem)/4)]" : "sm:w-[calc((100%-1.5rem)/2)] md:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-4.5rem)/4)]",
      )}
    >
      <MemberPhoto m={m} size={size} />
      <h3 className={cn("font-semibold text-balance text-primary", size === "lg" ? "text-2xl" : "text-xl")}>{m.name}</h3>
      {m.bio && <p className="text-pretty text-muted-foreground">{m.bio}</p>}
    </RevealItem>
  );
}

/** Core Committee members first (photo cards), then Executive Committee members below (names only). */
export function TeamGrid({ team }: { team: TeamMember[] }) {
  const groups = TEAM_GROUPS.map((g) => ({ ...g, people: team.filter((m) => m.role === g.role) })).filter((g) => g.people.length);
  return (
    <div className="flex flex-col gap-16">
      {groups.map((g) => (
        <div key={g.role} className="flex flex-col items-center gap-8">
          <Reveal>
            <span className="inline-block rounded-full bg-primary px-6 py-2.5 text-sm font-extrabold tracking-[0.16em] text-primary-foreground uppercase">
              {g.title}
            </span>
          </Reveal>
          {g.role === "Core Committee" ? (
            <Stagger className="flex w-full max-w-6xl flex-wrap justify-center gap-6">
              {g.people.map((m) => (
                <MemberCard key={m.id} m={m} size="lg" />
              ))}
            </Stagger>
          ) : (
            <Stagger className="flex w-full max-w-5xl flex-wrap justify-center gap-4">
              {g.people.map((m) => (
                <RevealItem
                  key={m.id}
                  className="rounded-2xl border bg-white px-6 py-4 text-center font-serif text-xl font-semibold text-primary shadow-[0_10px_40px_-28px_rgba(12,28,56,0.45)]"
                >
                  {m.name}
                </RevealItem>
              ))}
            </Stagger>
          )}
        </div>
      ))}
    </div>
  );
}

/** "Our team" section: heading plus the committee groups. Renders nothing when there is nobody to show. */
export function TeamSection({ team, heading }: { team: TeamMember[]; heading: { eyebrow: string; title: string } }) {
  if (!TEAM_GROUPS.some((g) => team.some((m) => m.role === g.role))) return null;
  return (
    <section className="bg-lavender-50/60 py-20 sm:py-24">
      <div className="container-page flex flex-col gap-12">
        <SectionHeading eyebrow={heading.eyebrow} title={heading.title} />
        <TeamGrid team={team} />
      </div>
    </section>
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

export function PageHero({ eyebrow, title, text, motto, image }: { eyebrow: string; title: string; text?: string; motto?: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-lavender-50">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-lavender-200/70 blur-3xl" />
      <div className="container-page relative grid items-center gap-10 pt-32 pb-16 md:pb-20 lg:grid-cols-[1.2fr_1fr] lg:pt-36">
        <Reveal className="flex flex-col gap-5">
          <p className="eyebrow text-forest-800">{eyebrow}</p>
          <h1 className="text-5xl leading-[1.06] font-semibold text-primary sm:text-6xl">{title}</h1>
          {text && <p className="max-w-2xl text-xl text-muted-foreground">{text}</p>}
          {motto && <p className="font-serif text-2xl text-forest-800">{motto}</p>}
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
