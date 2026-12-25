"use client";

import * as React from "react";
import Image from "@/components/site/smart-image";
import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, MapPin, Newspaper, Quote, Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Reveal, RevealItem, Stagger } from "./motion";
import type { JourneyItem, PressItem, SiteContent, VideoItem, VoiceItem } from "@/lib/content";
import { cn } from "@/lib/utils";

export function FounderSpotlight({ founder: FOUNDER, message }: { founder: SiteContent["founder"]; message?: string }) {
  return (
    <section className="relative overflow-hidden bg-white py-20 sm:py-24">
      <div aria-hidden className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-lavender-100 blur-3xl" />
      <div className="container-page relative grid items-center gap-12 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <Reveal className="mx-auto w-full max-w-sm">
          <div className="relative aspect-[4/4.6] overflow-hidden rounded-t-[12rem] rounded-b-3xl bg-lavender-100 shadow-[0_30px_60px_-30px_rgba(12,28,56,0.55)]">
            <Image src={FOUNDER.photo} alt={`${FOUNDER.name}, ${FOUNDER.role}`} fill sizes="(min-width:1024px) 416px, 90vw" className="object-cover object-top" />
          </div>
          <div className="relative -mt-8 mx-6 rounded-2xl bg-primary px-5 py-4 text-center text-white shadow-xl">
            <p className="font-serif text-2xl font-semibold">{FOUNDER.name}</p>
            <p className="text-sm font-bold tracking-wide text-lavender-300 uppercase">{FOUNDER.role}</p>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-6">
          <p className="eyebrow flex items-center gap-3 text-forest-800">
            <span aria-hidden className="h-px w-8 bg-forest-800" /> {FOUNDER.eyebrow}
          </p>
          <h2 className="text-4xl leading-[1.12] font-semibold text-primary sm:text-5xl">{FOUNDER.title}</h2>
          <p className="text-lg whitespace-pre-line text-muted-foreground">{FOUNDER.summary}</p>
          {message && (
            <blockquote className="rounded-2xl bg-lavender-50 p-6 font-serif text-xl text-primary" style={{ whiteSpace: "pre-line" }}>
              {message}
            </blockquote>
          )}
          <ul className="grid gap-3 sm:grid-cols-2">
            {FOUNDER.highlights.map((h) => (
              <li key={h} className="flex gap-3 rounded-2xl border bg-white p-4 text-[0.95rem] font-semibold">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-forest-800" aria-hidden />
                {h}
              </li>
            ))}
          </ul>
          <p className="flex gap-3 font-serif text-xl text-forest-800 italic">
            <Quote className="size-6 shrink-0 text-lavender-300" aria-hidden />
            {FOUNDER.motto}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function JourneyTimeline({ items: all, limit }: { items: JourneyItem[]; limit?: number }) {
  const items = limit ? all.slice(0, limit) : all;
  return (
    <ol className="relative flex flex-col gap-10 before:absolute before:top-2 before:bottom-2 before:left-[0.6rem] before:w-0.5 before:bg-lavender-200 md:before:left-1/2 md:before:-translate-x-1/2">
      {items.map((j, i) => (
        <li key={`${j.title}-${i}`} className="relative grid gap-5 pl-10 md:grid-cols-2 md:gap-12 md:pl-0">
          <span aria-hidden className="absolute top-2 left-0 grid size-5 place-items-center rounded-full bg-primary ring-4 ring-lavender-100 md:left-1/2 md:-translate-x-1/2" />
          <Reveal className={cn("md:pt-0", i % 2 ? "md:order-2" : "md:text-right")}>
            <div className={cn("flex flex-col gap-3", i % 2 ? "" : "md:items-end")}>
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-forest-800 px-4 py-1.5 text-sm font-extrabold text-white">
                <CalendarDays className="size-4" aria-hidden /> {j.date}
              </span>
              <h3 className="text-2xl leading-snug font-semibold text-primary sm:text-3xl">{j.title}</h3>
              <p className={cn("flex items-start gap-2 font-bold text-plum-700", i % 2 ? "" : "md:flex-row-reverse")}>
                <MapPin className="mt-1 size-4 shrink-0" aria-hidden /> {j.place}
              </p>
              <p className="text-muted-foreground">{j.text}</p>
              {j.people && (
                <p className={cn("flex items-start gap-2 text-[0.92rem] text-foreground/80", i % 2 ? "" : "md:flex-row-reverse")}>
                  <Users className="mt-1 size-4 shrink-0 text-plum-700" aria-hidden />
                  <span>{j.people}</span>
                </p>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.1} className={cn(i % 2 ? "md:order-1" : "")}>
            <div className={cn("relative aspect-[4/3] overflow-hidden rounded-3xl border bg-white shadow-[0_20px_40px_-28px_rgba(12,28,56,0.5)]")}>
              <Image
                src={j.image}
                alt={j.imageAlt || j.title}
                fill
                sizes="(min-width:768px) 560px, 100vw"
                className={j.fit === "contain" ? "object-contain p-2" : "object-cover"}
              />
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function PressGrid({ items: all, limit }: { items: PressItem[]; limit?: number }) {
  const [open, setOpen] = React.useState<PressItem | null>(null);
  const items = limit ? all.slice(0, limit) : all;
  return (
    <>
      <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((p) => (
          <RevealItem key={`${p.image}-${p.headline}`}>
            <button
              type="button"
              onClick={() => setOpen(p)}
              className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border bg-white text-left transition hover:-translate-y-1 hover:shadow-[0_24px_40px_-24px_rgba(12,28,56,0.45)] cursor-zoom-in"
            >
              <span className="relative block aspect-[4/3] overflow-hidden bg-[#f3efe7]">
                <Image src={p.image} alt="" fill sizes="(min-width:1024px) 280px, 50vw" className="object-cover object-top transition duration-700 group-hover:scale-105" />
              </span>
              <span className="flex flex-1 flex-col gap-2 p-5">
                <span className="flex items-center gap-2 text-sm font-extrabold text-forest-800">
                  <Newspaper className="size-4" aria-hidden /> {p.outlet} · {p.date}
                </span>
                <span className="font-serif text-lg leading-snug font-semibold text-foreground">{p.headline}</span>
                <span className="text-sm text-muted-foreground">{p.english}</span>
              </span>
            </button>
          </RevealItem>
        ))}
      </Stagger>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-3xl">
          <DialogTitle>{open?.headline}</DialogTitle>
          <DialogDescription>
            {open?.outlet} · {open?.date} — {open?.event}
          </DialogDescription>
          {open && (
            // natural size so the clipping stays readable; scrolls inside the dialog
            // eslint-disable-next-line @next/next/no-img-element
            <img src={open.image} alt={`${open.outlet} clipping: ${open.headline}`} className="w-full rounded-xl border" />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function Voices({ items: VOICES }: { items: VoiceItem[] }) {
  return (
    <Stagger className="grid gap-6 md:grid-cols-3">
      {VOICES.map((v) => (
        <RevealItem key={`${v.name}-${v.text.slice(0, 12)}`} className="flex flex-col gap-5 rounded-3xl bg-white/[0.07] p-7 ring-1 ring-white/10">
          <Quote className="size-9 text-lavender-300" aria-hidden />
          <p className="font-serif text-xl leading-relaxed text-white">“{v.text}”</p>
          <p className="mt-auto">
            <span className="block font-extrabold text-white">{v.name}</span>
            <span className="text-sm text-lavender-100">{v.role}</span>
          </p>
        </RevealItem>
      ))}
    </Stagger>
  );
}

export function VideoShowcase({ items: VIDEOS }: { items: VideoItem[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {VIDEOS.map((v, i) => (
        <Reveal key={`${v.src}-${i}`} delay={i * 0.1} className="flex flex-col gap-3">
          <div className="overflow-hidden rounded-3xl bg-plum-950 shadow-[0_24px_48px_-28px_rgba(31,13,46,0.8)]">
            <video src={v.src} poster={v.poster} controls preload="none" playsInline className="aspect-video w-full bg-plum-950" aria-label={v.title} />
          </div>
          <div>
            <p className="font-serif text-xl font-semibold text-primary">{v.title}</p>
            <p className="text-muted-foreground">{v.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export function NewsTeaser({ items }: { items: PressItem[] }) {
  return (
    <div className="flex flex-col gap-8">
      <PressGrid items={items} limit={4} />
      <div>
        <Button asChild variant="outline">
          <Link href="/news">
            All news coverage <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
