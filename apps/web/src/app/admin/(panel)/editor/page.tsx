"use client";

import * as React from "react";
import { ExternalLink, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NativeSelect } from "@/components/ui/form-controls";
import { SchemaForm } from "@/components/admin/fields";
import { EDITOR_SECTIONS } from "@/components/admin/editor-schema";
import { useSiteConfig } from "@/lib/use-site-config";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/content";
import { cn } from "@/lib/utils";

const PREVIEW: Record<string, string> = {
  hero: "/",
  stats: "/",
  welcome: "/",
  founder: "/about",
  visionMission: "/about",
  journey: "/about",
  videos: "/",
  whyJoin: "/activities",
  activities: "/activities",
  press: "/news",
  voices: "/news",
  membership: "/join",
  join: "/join",
  about: "/about",
  events: "/events",
  gallerySection: "/gallery",
  team: "/about",
  cta: "/",
  contact: "/contact",
  footer: "/",
};

export default function EditorPage() {
  const { content, update, save, dirty, saving, ready } = useSiteConfig();
  const [active, setActive] = React.useState<string>(EDITOR_SECTIONS[0].key);

  if (!ready || !content) return <div className="h-96 animate-pulse rounded-2xl bg-white" />;
  const section = EDITOR_SECTIONS.find((s) => s.key === active)!;
  const value = content[section.key] as unknown as Record<string, unknown>;

  const setSection = (v: Record<string, unknown>) => update.content({ ...content, [section.key]: v } as SiteContent);

  function reset() {
    if (!window.confirm(`Reset “${section.label}” to the original text and photos? (You still need to press Save.)`)) return;
    update.content({ ...content!, [section.key]: DEFAULT_CONTENT[section.key] } as SiteContent);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Website editor</h1>
          <p className="text-muted-foreground">Change any text, photo or list on the website. Press Save when you’re done.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href={PREVIEW[section.key] ?? "/"} target="_blank" rel="noopener">
              <ExternalLink /> View page
            </a>
          </Button>
          <Button onClick={() => save(["content"])} disabled={saving || !dirty}>
            <Save /> {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
          </Button>
        </div>
      </div>

      <div className="lg:hidden">
        <NativeSelect value={active} onChange={(e) => setActive(e.target.value)} aria-label="Choose a section to edit">
          {EDITOR_SECTIONS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label} — {s.page}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[17rem_1fr]">
        <nav aria-label="Sections" className="sticky top-6 hidden flex-col gap-1 rounded-2xl border bg-white p-2 lg:flex">
          {EDITOR_SECTIONS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setActive(s.key)}
              aria-current={active === s.key ? "true" : undefined}
              className={cn("rounded-xl px-3 py-2.5 text-left transition cursor-pointer", active === s.key ? "bg-primary text-white" : "hover:bg-secondary")}
            >
              <span className="block font-bold leading-tight">{s.label}</span>
              <span className={cn("text-xs", active === s.key ? "text-lavender-200" : "text-muted-foreground")}>{s.page}</span>
            </button>
          ))}
        </nav>

        <Card className="gap-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold">{section.label}</h2>
              <p className="text-muted-foreground">{section.description}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw className="size-4" /> Reset to original
            </Button>
          </div>
          <SchemaForm fields={section.fields} value={value} onChange={setSection} />
          <div className="flex justify-end border-t pt-5">
            <Button onClick={() => save(["content"])} disabled={saving || !dirty} size="lg">
              <Save /> {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
