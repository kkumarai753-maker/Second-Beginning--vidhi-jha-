"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/form-controls";
import { SchemaForm } from "@/components/admin/fields";
import { BRAND_FIELDS } from "@/components/admin/editor-schema";
import { useSiteConfig } from "@/lib/use-site-config";
import { contrast, DEFAULT_THEME, themeCss, type SiteContent, type Theme } from "@/lib/content";

const COLOR_FIELDS: { key: keyof Theme; label: string; hint: string }[] = [
  { key: "primary", label: "Main colour", hint: "Buttons, headings, purple sections" },
  { key: "secondary", label: "Second colour", hint: "Green strip, badges, contact section" },
  { key: "highlight", label: "Soft highlight", hint: "Light backgrounds and accents" },
  { key: "background", label: "Page background", hint: "Behind all content" },
];

const PRESETS: { name: string; theme: Theme }[] = [
  { name: "Navy & bronze (SB logo)", theme: DEFAULT_THEME },
  { name: "Purple & green (old logo)", theme: { primary: "#3c1854", secondary: "#184830", highlight: "#c0a8e4", background: "#fbf8f3" } },
  { name: "Royal blue & gold", theme: { primary: "#1d2f6f", secondary: "#8a6a12", highlight: "#e9c46a", background: "#fbf8f1" } },
  { name: "Magenta & plum", theme: { primary: "#7a1f5c", secondary: "#3d5a3a", highlight: "#f2a7cf", background: "#fdf7fa" } },
  { name: "Emerald & gold", theme: { primary: "#0f4c3a", secondary: "#9a6b12", highlight: "#d9c27a", background: "#fbf9f2" } },
];

const HEX = /^#[0-9a-f]{6}$/i;

function ContrastNote({ label, a, b }: { label: string; a: string; b: string }) {
  if (!HEX.test(a) || !HEX.test(b)) return null;
  const r = contrast(a, b);
  const ok = r >= 4.5;
  return (
    <p className={ok ? "flex items-center gap-2 text-sm text-forest-800" : "flex items-center gap-2 text-sm font-bold text-destructive"}>
      {ok ? <CheckCircle2 className="size-4" /> : <AlertTriangle className="size-4" />}
      {label}: {r.toFixed(1)} : 1 {ok ? "— easy to read" : "— too light, text will be hard to read"}
    </p>
  );
}

export default function BrandingPage() {
  const { content, theme, update, save, dirty, saving, ready } = useSiteConfig();
  if (!ready || !content || !theme) return <div className="h-96 animate-pulse rounded-2xl bg-white" />;

  const setColor = (k: keyof Theme, v: string) => update.theme({ ...theme, [k]: v });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Branding & colours</h1>
          <p className="text-muted-foreground">Logo, name, tagline and the colours of the whole website.</p>
        </div>
        <Button onClick={() => save(["content", "theme"])} disabled={saving || !dirty}>
          <Save /> {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Button>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card>
          <CardTitle>Logo & name</CardTitle>
          <SchemaForm
            fields={BRAND_FIELDS}
            value={content.brand as unknown as Record<string, unknown>}
            onChange={(v) => update.content({ ...content, brand: v as unknown as SiteContent["brand"] })}
          />
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle>Colours</CardTitle>
            <CardDescription>Every shade on the website is made from these four colours.</CardDescription>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => update.theme(p.theme)}
                  className="flex items-center gap-2 rounded-full border bg-white py-1.5 pr-4 pl-1.5 text-sm font-bold hover:border-primary cursor-pointer"
                >
                  <span className="flex">
                    {[p.theme.primary, p.theme.secondary, p.theme.highlight].map((c) => (
                      <span key={c} className="-mr-1.5 size-6 rounded-full border-2 border-white" style={{ background: c }} />
                    ))}
                  </span>
                  <span className="ml-1.5">{p.name}</span>
                </button>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {COLOR_FIELDS.map((f) => (
                <div key={f.key} className="flex flex-col gap-1.5">
                  <Label htmlFor={`c-${f.key}`}>{f.label}</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={HEX.test(theme[f.key]) ? theme[f.key] : "#000000"}
                      onChange={(e) => setColor(f.key, e.target.value)}
                      className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border bg-white p-1"
                      aria-label={`${f.label} picker`}
                    />
                    <Input id={`c-${f.key}`} value={theme[f.key]} onChange={(e) => setColor(f.key, e.target.value.trim())} maxLength={7} className="font-mono uppercase" />
                  </div>
                  <p className="text-xs text-muted-foreground">{f.hint}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-1 rounded-xl bg-muted p-3">
              <ContrastNote label="White text on main colour" a="#ffffff" b={theme.primary} />
              <ContrastNote label="White text on second colour" a="#ffffff" b={theme.secondary} />
              <ContrastNote label="Main colour on background" a={theme.primary} b={theme.background} />
            </div>
            <div>
              <Button variant="ghost" size="sm" onClick={() => update.theme(DEFAULT_THEME)}>
                <RotateCcw className="size-4" /> Back to logo colours
              </Button>
            </div>
          </Card>

          <Card>
            <CardTitle>Live preview</CardTitle>
            {/* scoped preview using the same CSS variables as the website */}
            <style>{themeCss(theme).replace(":root", ".brand-preview")}</style>
            <div className="brand-preview overflow-hidden rounded-2xl border" style={{ background: "var(--brand-bg)" }}>
              <div className="flex items-center gap-3 bg-white p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={content.brand.logoUrl || "/brand/sb-mark.svg"} alt="" className="size-10 object-contain" />
                <div className="leading-tight">
                  <p className="font-serif text-lg font-semibold" style={{ color: "var(--brand-secondary)" }}>
                    {content.brand.name}
                  </p>
                  <p className="text-[0.65rem] font-extrabold tracking-widest uppercase" style={{ color: "var(--brand-primary)" }}>
                    {content.brand.subtitle}
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-3 p-5" style={{ background: "color-mix(in oklab, var(--brand-highlight) 14%, white)" }}>
                <p className="font-serif text-2xl font-semibold" style={{ color: "var(--brand-primary)" }}>
                  {content.hero.title}
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full px-5 py-2.5 font-bold text-white" style={{ background: "var(--brand-primary)" }}>
                    Join the Community
                  </span>
                  <span className="rounded-full px-5 py-2.5 font-bold text-white" style={{ background: "var(--brand-secondary)" }}>
                    Events
                  </span>
                </div>
              </div>
              <div className="p-4 text-sm font-bold text-white" style={{ background: "var(--brand-secondary)" }}>
                {content.stats.items[0]?.label ?? "Numbers strip"}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
