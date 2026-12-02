"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SiteContent } from "@/lib/content";
import { waUrl } from "@/lib/utils";
import { QUICK_MESSAGES } from "@/lib/wa-messages";
import { WaIcon } from "@/components/site/brand-icons";

/** Full-bleed hero with a muted loop of real event footage. */
export function HeroVideo({ whatsappNumber, hero, brand }: { whatsappNumber: string; hero: SiteContent["hero"]; brand: SiteContent["brand"] }) {
  const WORDS = brand.pillars.length ? brand.pillars : ["Connect"];
  const ref = React.useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = React.useState(true);
  const [word, setWord] = React.useState(0);

  React.useEffect(() => {
    if (reduce) {
      ref.current?.pause();
      setPlaying(false);
    }
  }, [reduce]);

  React.useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2200);
    return () => clearInterval(t);
  }, [reduce, WORDS.length]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => undefined);
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <section aria-label="Welcome" className="relative isolate overflow-hidden bg-plum-950">
      <video
        ref={ref}
        className="absolute inset-0 -z-10 size-full object-cover"
        src={hero.videoUrl || undefined}
        poster={hero.posterUrl}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-plum-950/95 via-plum-900/80 to-plum-900/30" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-plum-950/70 to-transparent" />

      <div className="container-page flex min-h-[100svh] flex-col justify-center gap-7 pt-32 pb-16 text-white sm:pt-36 sm:pb-24 lg:min-h-[48rem]">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="eyebrow w-fit rounded-full bg-white/10 px-4 py-2 text-lavender-100 ring-1 ring-white/20 backdrop-blur"
        >
          {hero.kicker}
        </motion.p>
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="max-w-3xl text-5xl leading-[1.04] font-semibold sm:text-6xl lg:text-7xl"
        >
          {hero.title}
        </motion.h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="max-w-xl text-xl text-lavender-100"
        >
          {hero.text}
        </motion.p>

        <p className="flex items-center gap-3 text-2xl font-semibold sm:text-3xl" aria-live="off">
          <span className="font-serif italic text-lavender-300">{hero.rotatingPrefix}</span>
          <span className="relative inline-flex h-[1.35em] min-w-[8ch] items-center overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={WORDS[word % WORDS.length]}
                initial={reduce ? false : { y: "60%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-60%", opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="font-serif"
              >
                {(WORDS[word % WORDS.length] ?? "").toLowerCase()}.
              </motion.span>
            </AnimatePresence>
          </span>
        </p>

        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" variant="light">
            <Link href="/join">
              {hero.joinLabel} <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="whatsapp">
            <a href={waUrl(whatsappNumber, QUICK_MESSAGES.join)} target="_blank" rel="noopener">
              <WaIcon className="ring-2 ring-white/90" /> {hero.whatsappLabel}
            </a>
          </Button>
        </div>
        <p className="font-serif text-2xl text-lavender-100 italic">“{brand.hinglish}”</p>
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause background video" : "Play background video"}
        className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur hover:bg-white/25 cursor-pointer sm:right-6 sm:bottom-6 max-sm:bottom-24"
      >
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
      </button>
    </section>
  );
}
