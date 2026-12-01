"use client";

import * as React from "react";
import { Copy, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { adminApi } from "@/lib/admin-api";
import { uploadImage, type MediaItem } from "@/lib/upload";

function kb(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

export default function MediaPage() {
  const [items, setItems] = React.useState<MediaItem[] | null>(null);
  const [busy, setBusy] = React.useState("");
  const fileRef = React.useRef<HTMLInputElement>(null);
  const load = React.useCallback(() => adminApi<MediaItem[]>("/media").then(setItems).catch((e) => toast.error(e.message)), []);
  React.useEffect(() => void load(), [load]);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    try {
      for (const [i, f] of files.entries()) {
        setBusy(`Uploading ${i + 1} of ${files.length}…`);
        await uploadImage(f);
      }
      if (files.length) toast.success("Uploaded");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function remove(m: MediaItem) {
    if (!window.confirm(`Delete “${m.filename}”? If it is used on the website, that spot will show no image.`)) return;
    await adminApi(`/media/${m.id}`, { method: "DELETE" }).catch((e) => toast.error(e.message));
    load();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Media library</h1>
          <p className="text-muted-foreground">All images you have uploaded. Photos are compressed automatically to load fast.</p>
        </div>
        <div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
          <Button onClick={() => fileRef.current?.click()} disabled={!!busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Upload />} {busy || "Upload images"}
          </Button>
        </div>
      </div>
      {items?.length === 0 && <p className="text-muted-foreground">No uploads yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items?.map((m) => (
          <Card key={m.id} className="gap-2 p-3">
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[repeating-conic-gradient(#efede8_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={m.filename} className="size-full object-contain" loading="lazy" />
            </div>
            <p className="truncate text-sm font-bold" title={m.filename}>
              {m.filename}
            </p>
            <p className="text-xs text-muted-foreground">
              {m.width && m.height ? `${m.width}×${m.height} · ` : ""}
              {kb(m.size)}
            </p>
            <div className="flex justify-between">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  navigator.clipboard?.writeText(location.origin + m.url);
                  toast.success("Link copied");
                }}
              >
                <Copy className="size-4" /> Copy link
              </Button>
              <Button size="sm" variant="ghost" onClick={() => remove(m)} aria-label={`Delete ${m.filename}`}>
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
