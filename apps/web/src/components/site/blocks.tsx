import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, MessageCircle, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, RevealItem, Stagger } from "./motion";
import { SectionHeading } from "./section-heading";
import { ACTIVITIES, BENEFITS, JOIN_STEPS, WHY_JOIN } from "@/lib/content";
import { waUrl } from "@/lib/utils";
import type { TeamMember, Testimonial } from "@/lib/api";

export function ActivitiesGrid({ detailed = false }: { detailed?: boolean }) {
  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5" gap={0.05}>
      {ACTIVITIES.map(({ title, text, icon: Icon }) => (
        <RevealItem
          key={title}
          className="group flex flex-col gap-3 rounded-2xl border bg-white p-5 transition hover:-translate-y-1 hover:border-lavender-300 hover:shadow-[0_18px_30px_-20px_rgba(60,24,84,0.45)]"
        >
          <span className="grid size-12 place-items-center rounded-full bg-forest-800 text-white transition group-hover:bg-primary">
            <Icon className="size-6" aria-hidden />
          </span>
          <h3 className="font-sans text-lg leading-snug font-extrabold">{title}</h3>
          {detailed && <p className="text-[0.95rem] text-muted-foreground">{text}</p>}
        </RevealItem>
      ))}
    </Stagger>
  );
}

export function WhyJoin() {
  return (
    <section className="relative overflow-hidden bg-primary py-24 text-white">
      <Image src="/images/logo-mark.png" alt="" width={520} height={566} aria-hidden className="pointer-events-none absolute -right-24 -bottom-24 opacity-[0.07]" />
      <div className="container-page relative flex flex-col gap-14">
        <SectionHeading tone="dark" eyebrow="Why join us" title="Five reasons women join Second Beginning" />
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {WHY_JOIN.map(({ title, text, icon: Icon }) => (
            <RevealItem key={title} className="flex flex-col gap-4 rounded-3xl bg-white/[0.07] p-6 ring-1 ring-white/10 backdrop-blur-sm transition hover:bg-white/[0.12]">
              <span className="grid size-12 place-items-center rounded-full bg-lavender-300 text-plum-900">
                <Icon className="size-6" aria-hidden />
              </span>
              <h3 className="text-2xl leading-tight font-semibold">{title}</h3>
              <p className="text-lavender-100">{text}</p>
            </RevealItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

export function Benefits() {
  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {BENEFITS.map((b) => (
        <RevealItem key={b} className="flex items-center gap-4 rounded-2xl border bg-white p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-100 text-forest-800">
            <Check className="size-5" aria-hidden />
          </span>
          <span className="text-lg font-bold">{b}</span>
        </RevealItem>
      ))}
    </Stagger>
  );
}

export function JoinSteps({ fee }: { fee?: string }) {
  return (
    <div className="flex flex-col gap-8 rounded-[2rem] bg-lavender-100 p-8 sm:p-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-3xl font-semibold text-primary sm:text-4xl">How to join — 4 simple steps</h3>
        {fee && <p className="rounded-full bg-white px-5 py-2 font-bold text-primary">Membership fee: {fee}</p>}
      </div>
      <Stagger className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {JOIN_STEPS.map((s, i) => (
          <RevealItem key={s.title} className="relative flex flex-col gap-2">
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

export function TeamGrid({ team }: { team: TeamMember[] }) {
  const leaders = team.filter((m) => !GROUP_ROLES.includes(m.role));
  const groups = GROUP_ROLES.map((role) => ({ role, people: team.filter((m) => m.role === role) })).filter((g) => g.people.length);
  return (
    <div className="flex flex-col gap-12">
      <Stagger className="flex flex-wrap justify-center gap-6">
        {leaders.map((m) => (
          <RevealItem key={m.id} className="flex w-full max-w-xs flex-col items-center gap-4 rounded-3xl border bg-white p-8 text-center">
            <div className="relative size-36 overflow-hidden rounded-full bg-lavender-100 ring-4 ring-lavender-200 ring-offset-4">
              {m.photoUrl ? (
                <Image src={m.photoUrl} alt={m.name} fill sizes="144px" className="object-cover object-top" />
              ) : (
                <span className="grid size-full place-items-center font-serif text-5xl font-semibold text-primary">{initials(m.name)}</span>
              )}
            </div>
            <div>
              <h3 className="text-2xl font-semibold">{m.name}</h3>
              <p className="font-bold text-forest-800">{m.role}</p>
            </div>
            {m.bio && <p className="text-muted-foreground">{m.bio}</p>}
          </RevealItem>
        ))}
      </Stagger>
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

export function DirectorMessage({ message, director }: { message: string; director?: TeamMember }) {
  if (!message || !director) return null;
  return (
    <section className="bg-white py-24">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[22rem_1fr]">
        <Reveal className="flex flex-col items-center gap-3 text-center">
          <div className="relative h-96 w-80 overflow-hidden rounded-t-[10rem] rounded-b-3xl bg-lavender-100">
            {director.photoUrl ? (
              <Image src={director.photoUrl} alt={director.name} fill sizes="320px" className="object-cover" />
            ) : (
              <span className="grid size-full place-items-center font-serif text-7xl text-primary">{initials(director.name)}</span>
            )}
          </div>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-6">
          <p className="eyebrow text-forest-800">Message from the {director.role}</p>
          <Quote className="size-12 text-lavender-300" aria-hidden />
          <p className="font-serif text-2xl leading-relaxed text-primary sm:text-3xl" style={{ whiteSpace: "pre-line" }}>
            {message}
          </p>
          <p>
            <span className="block text-xl font-extrabold">{director.name}</span>
            <span className="text-forest-800">{director.role}, Second Beginning Welfare Foundation</span>
          </p>
        </Reveal>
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

export function CtaBand({ whatsappNumber }: { whatsappNumber: string }) {
  return (
    <section className="container-page py-24">
      <Reveal className="grid overflow-hidden rounded-[2rem] bg-plum-900 lg:grid-cols-2">
        <div className="relative min-h-72">
          <Image src="/images/joyful-moments.jpg" alt="Members dancing joyfully at a Second Beginning gathering" fill sizes="(min-width:1024px) 600px, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center gap-6 p-8 text-white sm:p-12">
          <h2 className="text-4xl leading-tight font-semibold sm:text-5xl">Are you ready for your second beginning?</h2>
          <p className="text-lg text-lavender-100">Together, we create memories, build bonds and inspire each other.</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="light">
              <Link href="/join">
                Join Now <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="whatsapp">
              <a href={waUrl(whatsappNumber, "Namaste! I'm ready to join Second Beginning.")} target="_blank" rel="noopener">
                <MessageCircle /> WhatsApp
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
      <div className="container-page relative grid items-center gap-10 py-16 md:py-20 lg:grid-cols-[1.2fr_1fr]">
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
