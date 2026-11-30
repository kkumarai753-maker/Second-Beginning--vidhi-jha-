"use client";

import * as React from "react";
import { toast } from "sonner";
import { adminApi } from "./admin-api";
import { mergeContent, mergeLayout, mergeTheme, type Layout, type SiteContent, type Theme } from "./content";

type Raw = { content: unknown; theme: unknown; layout: unknown };

/** Loads the editable website config (merged with defaults) and saves it back. */
export function useSiteConfig() {
  const [content, setContent] = React.useState<SiteContent | null>(null);
  const [theme, setTheme] = React.useState<Theme | null>(null);
  const [layout, setLayout] = React.useState<Layout | null>(null);
  const [dirty, setDirty] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    adminApi<Raw>("/site-config")
      .then((r) => {
        setContent(mergeContent(r.content));
        setTheme(mergeTheme(r.theme));
        setLayout(mergeLayout(r.layout));
      })
      .catch((e) => toast.error(e.message));
  }, []);

  // warn before leaving with unsaved changes
  React.useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const update = {
    content: (c: SiteContent) => (setContent(c), setDirty(true)),
    theme: (t: Theme) => (setTheme(t), setDirty(true)),
    layout: (l: Layout) => (setLayout(l), setDirty(true)),
  };

  async function save(parts: ("content" | "theme" | "layout")[]) {
    setSaving(true);
    try {
      const body: Record<string, unknown> = {};
      if (parts.includes("content")) body.content = content;
      if (parts.includes("theme")) body.theme = theme;
      if (parts.includes("layout")) body.layout = layout;
      await adminApi("/site-config", { method: "PUT", json: body });
      setDirty(false);
      toast.success("Saved! The website is updated.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return { content, theme, layout, update, save, dirty, saving, ready: !!content && !!theme && !!layout };
}
