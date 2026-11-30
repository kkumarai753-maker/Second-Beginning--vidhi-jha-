"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, RotateCcw, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription } from "@/components/ui/card";
import { useSiteConfig } from "@/lib/use-site-config";
import { DEFAULT_LAYOUT, HOME_SECTIONS } from "@/lib/content";
import { cn } from "@/lib/utils";

export default function LayoutEditorPage() {
  const { layout, update, save, dirty, saving, ready } = useSiteConfig();
  if (!ready || !layout) return <div className="h-96 animate-pulse rounded-2xl bg-white" />;
  const items = layout.home;
  const label = (k: string) => HOME_SECTIONS.find((s) => s.key === k)?.label ?? k;

  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    update.layout({ home: next });
  };
  const toggle = (i: number) => update.layout({ home: items.map((s, k) => (k === i ? { ...s, visible: !s.visible } : s)) });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Homepage layout</h1>
          <p className="text-muted-foreground">Show, hide and re-order the sections of the home page. The top video banner always stays first.</p>
        </div>
        <Button onClick={() => save(["layout"])} disabled={saving || !dirty}>
          <Save /> {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Button>
      </div>
      <Card className="max-w-2xl gap-2 p-3 sm:p-4">
        <CardDescription className="px-2 pb-2">Use the arrows to move a section up or down. Hidden sections stay saved and can be shown again any time.</CardDescription>
        <ol className="flex flex-col gap-2">
          <li className="flex items-center gap-3 rounded-xl border border-dashed bg-muted px-4 py-3 font-bold text-muted-foreground">Top video banner (always first)</li>
          {items.map((s, i) => (
            <li key={s.key} className={cn("flex items-center gap-2 rounded-xl border bg-white py-1.5 pr-1.5 pl-4", !s.visible && "opacity-60")}>
              <span className="w-6 text-sm font-bold text-muted-foreground">{i + 1}</span>
              <span className={cn("flex-1 font-bold", !s.visible && "line-through")}>{label(s.key)}</span>
              <Button size="sm" variant={s.visible ? "secondary" : "outline"} onClick={() => toggle(i)} aria-label={s.visible ? `Hide ${label(s.key)}` : `Show ${label(s.key)}`}>
                {s.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />} {s.visible ? "Shown" : "Hidden"}
              </Button>
              <Button size="icon" variant="ghost" className="size-10" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                <ArrowUp className="size-4" />
              </Button>
              <Button size="icon" variant="ghost" className="size-10" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down">
                <ArrowDown className="size-4" />
              </Button>
            </li>
          ))}
        </ol>
        <div className="px-2 pt-2">
          <Button variant="ghost" size="sm" onClick={() => update.layout(DEFAULT_LAYOUT)}>
            <RotateCcw className="size-4" /> Back to original order
          </Button>
        </div>
      </Card>
    </div>
  );
}
