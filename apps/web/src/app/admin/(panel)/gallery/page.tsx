"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, Film, ImagePlus, Images, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/form-controls";
import { MediaPicker } from "@/components/admin/fields";
import { adminApi } from "@/lib/admin-api";
import { uploadImage } from "@/lib/upload";
import { isVideo } from "@/components/site/gallery";

type G = { id: string; url: string; caption: string; order: number };

export default function GalleryAdminPage() {
  const [items, setItems] = React.useState<G[] | null>(null);
  const [busy, setBusy] = React.useState<string>("");
  const [picker, setPicker] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const load = React.useCallback(() => adminApi<G[]>("/gallery").then(setItems).catch((e) => toast.error(e.message)), []);
  React.useEffect(() => void load(), [load]);

  async function addUrl(url: string, caption = "") {
    await adminApi("/gallery", { method: "POST", json: { url, caption } });
  }

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    try {
      for (const [i, f] of files.entries()) {
        setBusy(`Uploading ${i + 1} of ${files.length}…`);
        const m = await uploadImage(f);
        await addUrl(m.url, f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
      }
      toast.success(files.length > 1 ? `${files.length} photos added` : "Photo added");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function addVideo() {
    const url = window.prompt("Paste the video link (.mp4), e.g. /videos/my-event.mp4 or https://…/video.mp4")?.trim();
    if (!url) return;
    if (!isVideo(url)) return void toast.error("Please use a direct .mp4, .webm or .mov link.");
    const caption = window.prompt("Caption for this video", "")?.trim() ?? "";
    try {
      await addUrl(url, caption);
      toast.success("Video added");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  async function saveCaption(g: G, caption: string) {
    if (caption === g.caption) return;
    await adminApi(`/gallery/${g.id}`, { method: "PATCH", json: { caption } }).catch((e) => toast.error(e.message));
    toast.success("Caption saved");
    load();
  }

  async function move(i: number, d: number) {
    if (!items) return;
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
    await adminApi("/gallery-order", { method: "PUT", json: { ids: next.map((g) => g.id) } }).catch((e) => toast.error(e.message));
  }

  async function remove(g: G) {
    if (!window.confirm(isVideo(g.url) ? "Remove this video from the gallery?" : "Remove this photo from the gallery?")) return;
    await adminApi(`/gallery/${g.id}`, { method: "DELETE" }).catch((e) => toast.error(e.message));
    load();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Gallery</h1>
          <p className="text-muted-foreground">Add event photos (select many at once) or videos. The first 4 also appear on the home page.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
          <Button variant="outline" onClick={() => setPicker(true)}>
            <Images /> Choose existing
          </Button>
          <Button variant="outline" onClick={addVideo}>
            <Film /> Add video
          </Button>
          <Button onClick={() => fileRef.current?.click()} disabled={!!busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Upload />} {busy || "Upload photos"}
          </Button>
        </div>
      </div>

      {items?.length === 0 && (
        <Card className="items-center py-12 text-center">
          <ImagePlus className="size-10 text-plum-700" />
          <p className="font-bold">No photos yet — upload your first event photos.</p>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items?.map((g, i) => (
          <Card key={g.id} className="gap-3 p-3">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-lavender-100">
              {isVideo(g.url) ? (
                <video src={g.url} muted playsInline preload="metadata" controls className="size-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={g.url} alt={g.caption} className="size-full object-cover" loading="lazy" />
              )}
              <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-extrabold">{i + 1}</span>
            </div>
            <Input defaultValue={g.caption} onBlur={(e) => saveCaption(g, e.target.value)} placeholder="Caption" aria-label="Caption" className="h-10" />
            <div className="flex items-center justify-between">
              <div className="flex">
                <Button size="icon" variant="ghost" className="size-10" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move earlier">
                  <ArrowLeft className="size-4" />
                </Button>
                <Button size="icon" variant="ghost" className="size-10" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move later">
                  <ArrowRight className="size-4" />
                </Button>
              </div>
              <Button size="sm" variant="ghost" onClick={() => remove(g)}>
                <Trash2 className="size-4 text-destructive" /> Remove
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <MediaPicker
        open={picker}
        onClose={() => setPicker(false)}
        onPick={async (url) => {
          await addUrl(url).catch((e) => toast.error(e.message));
          toast.success("Photo added");
          load();
        }}
      />
    </div>
  );
}
