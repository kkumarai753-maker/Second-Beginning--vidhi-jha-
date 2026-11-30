"use client";

import * as React from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import type { StatItem } from "@/lib/content";

function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  React.useEffect(() => {
    if (!inView || !ref.current || reduce) return;
    const from = to > 1000 ? to - 40 : 0;
    const c = animate(from, to, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${prefix}${Math.round(v)}${suffix}`;
      },
    });
    return () => c.stop();
  }, [inView, to, prefix, suffix, reduce]);
  return <span ref={ref}>{`${prefix}${to}${suffix}`}</span>;
}

export function StatsBand({ items }: { items: StatItem[] }) {
  return (
    <section className="bg-forest-800 text-white">
      <div className="container-page grid grid-cols-2 gap-y-8 py-12 lg:grid-cols-4">
        {items.map((s) => (
          <div key={s.label} className="flex flex-col items-center gap-1 border-white/15 px-3 text-center lg:border-l lg:first:border-l-0">
            <span className="font-serif text-4xl leading-none font-semibold tabular-nums sm:text-5xl">
              <CountUp to={Number(s.value) || 0} prefix={s.prefix} suffix={s.suffix} />
            </span>
            <span className="text-[0.95rem] font-semibold text-forest-100">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
