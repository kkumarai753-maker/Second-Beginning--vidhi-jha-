"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { adminApi } from "@/lib/admin-api";
import { BUILTIN_IMAGES, uploadImage, type MediaItem } from "@/lib/upload";
import { ICONS } from "@/lib/content";
import { cn } from "@/lib/utils";

/* ---------------- Media picker ---------------- */

export function MediaPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (url: string) => void }) {
  const [items, setItems] = React.useState<MediaItem[] | null>(null);
  const [busy, setBusy] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    adminApi<MediaItem[]>("/media").then(setItems).catch((e) => toast.error(e.message));
  }, [open]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    try {
      const m = await uploadImage(f);
      toast.success("Image uploaded");
      onPick(m.url);
      onClose();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const tile = (url: string, label?: string) => (
    <button
      key={url}
      type="button"
      onClick={() => (onPick(url), onClose())}
      className="group relative aspect-square overflow-hidden rounded-xl border bg-[repeating-conic-gradient(#f2eef6_0_25%,#fff_0_50%)] bg-[length:16px_16px] hover:ring-2 hover:ring-primary cursor-pointer"
      title={label ?? url}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="" loading="lazy" className="size-full object-contain" />
    </button>
  );

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogTitle>Choose an image</DialogTitle>
        <DialogDescription>Upload a new photo or pick one you already have. Photos are compressed automatically.</DialogDescription>
        <div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <Button onClick={() => fileRef.current?.click()} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <Upload />} {busy ? "Uploading…" : "Upload from phone / computer"}
          </Button>
        </div>
        {items && items.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="font-bold">Your uploads</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{items.map((m) => tile(m.url, m.filename))}</div>
          </div>
        )}
        <div className="flex flex-col gap-2">
          <p className="font-bold">Website photos</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{BUILTIN_IMAGES.map((u) => tile(u))}</div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Image field ---------------- */

export function ImageField({ label, value, onChange, hint, aspect = "video" }: { label: string; value: string; onChange: (v: string) => void; hint?: string; aspect?: "video" | "square" }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap items-center gap-3">
        <div
          className={cn(
            "relative overflow-hidden rounded-xl border bg-[repeating-conic-gradient(#f2eef6_0_25%,#fff_0_50%)] bg-[length:16px_16px]",
            aspect === "square" ? "size-24" : "h-24 w-36",
          )}
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-contain" />
          ) : (
            <span className="grid size-full place-items-center text-xs text-muted-foreground">No image</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={() => setOpen(true)}>
            <ImagePlus className="size-4" /> {value ? "Change" : "Add image"}
          </Button>
          {value && (
            <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")}>
              <X className="size-4" /> Remove
            </Button>
          )}
        </div>
      </div>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
      <MediaPicker open={open} onClose={() => setOpen(false)} onPick={onChange} />
    </div>
  );
}

/* ---------------- Icon picker ---------------- */

export function IconField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(ICONS).map(([name, Icon]) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={value === name}
            onClick={() => onChange(name)}
            className={cn(
              "grid size-10 place-items-center rounded-lg border transition cursor-pointer",
              value === name ? "border-primary bg-primary text-white" : "bg-white hover:border-plum-500",
            )}
          >
            <Icon className="size-5" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Schema-driven form ---------------- */

export type Field =
  | { key: string; label: string; type: "text" | "textarea" | "image" | "icon" | "number" | "url" | "select"; hint?: string; options?: string[] }
  | { key: string; label: string; type: "strings"; hint?: string; itemLabel?: string }
  | { key: string; label: string; type: "list"; fields: Field[]; hint?: string; itemLabel?: string; titleKey?: string };

type Obj = Record<string, unknown>;

function move<T>(arr: T[], i: number, d: number) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const out = [...arr];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

function blankFor(fields: Field[]): Obj {
  return Object.fromEntries(fields.map((f) => [f.key, f.type === "list" || f.type === "strings" ? [] : f.type === "number" ? 0 : f.type === "icon" ? "sparkles" : ""]));
}

function StringsEditor({ field, value, onChange }: { field: Extract<Field, { type: "strings" }>; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-bold">{field.label}</legend>
      {field.hint && <p className="-mt-1 text-sm text-muted-foreground">{field.hint}</p>}
      {value.map((v, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <Input value={v} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} aria-label={`${field.itemLabel ?? "Item"} ${i + 1}`} />
          <Button type="button" size="icon" variant="ghost" className="size-10 shrink-0" onClick={() => onChange(move(value, i, -1))} aria-label="Move up" disabled={i === 0}>
            <ArrowUp className="size-4" />
          </Button>
          <Button type="button" size="icon" variant="ghost" className="size-10 shrink-0" onClick={() => onChange(move(value, i, 1))} aria-label="Move down" disabled={i === value.length - 1}>
            <ArrowDown className="size-4" />
          </Button>
          <Button type="button" size="icon" variant="ghost" className="size-10 shrink-0" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove">
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      ))}
      <div>
        <Button type="button" size="sm" variant="secondary" onClick={() => onChange([...value, ""])}>
          <Plus className="size-4" /> Add {field.itemLabel?.toLowerCase() ?? "item"}
        </Button>
      </div>
    </fieldset>
  );
}

function ListEditor({ field, value, onChange }: { field: Extract<Field, { type: "list" }>; value: Obj[]; onChange: (v: Obj[]) => void }) {
  const [open, setOpen] = React.useState<number | null>(null);
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 font-bold">{field.label}</legend>
      {field.hint && <p className="-mt-1 text-sm text-muted-foreground">{field.hint}</p>}
      {value.map((item, i) => {
        const title = String(item[field.titleKey ?? field.fields[0].key] ?? "") || `${field.itemLabel ?? "Item"} ${i + 1}`;
        const isOpen = open === i;
        return (
          <div key={i} className="rounded-2xl border bg-white">
            <div className="flex items-center gap-1 p-2 pl-4">
              <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="min-w-0 flex-1 truncate py-2 text-left font-bold cursor-pointer" aria-expanded={isOpen}>
                <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                {title}
              </button>
              <Button type="button" size="icon" variant="ghost" className="size-10" onClick={() => (onChange(move(value, i, -1)), setOpen(null))} aria-label="Move up" disabled={i === 0}>
                <ArrowUp className="size-4" />
              </Button>
              <Button type="button" size="icon" variant="ghost" className="size-10" onClick={() => (onChange(move(value, i, 1)), setOpen(null))} aria-label="Move down" disabled={i === value.length - 1}>
                <ArrowDown className="size-4" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-10"
                onClick={() => window.confirm(`Remove “${title}”?`) && (onChange(value.filter((_, k) => k !== i)), setOpen(null))}
                aria-label="Remove"
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
            {isOpen && (
              <div className="border-t p-4">
                <SchemaForm fields={field.fields} value={item} onChange={(v) => onChange(value.map((x, k) => (k === i ? v : x)))} />
              </div>
            )}
          </div>
        );
      })}
      <div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => {
            onChange([...value, blankFor(field.fields)]);
            setOpen(value.length);
          }}
        >
          <Plus className="size-4" /> Add {field.itemLabel?.toLowerCase() ?? "item"}
        </Button>
      </div>
    </fieldset>
  );
}

export function SchemaForm({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  const set = (k: string, v: unknown) => onChange({ ...value, [k]: v });
  return (
    <div className="flex flex-col gap-5">
      {fields.map((f) => {
        const id = `f-${f.key}-${Math.abs(hash(f.label))}`;
        const v = value[f.key];
        switch (f.type) {
          case "text":
          case "url":
          case "number":
            return (
              <div key={f.key} className="flex flex-col gap-1.5">
                <Label htmlFor={id}>{f.label}</Label>
                <Input id={id} type={f.type === "number" ? "number" : "text"} value={String(v ?? "")} onChange={(e) => set(f.key, f.type === "number" ? Number(e.target.value) : e.target.value)} />
                {f.hint && <p className="text-sm text-muted-foreground">{f.hint}</p>}
              </div>
            );
          case "select":
            return (
              <div key={f.key} className="flex flex-col gap-1.5">
                <Label htmlFor={id}>{f.label}</Label>
                <NativeSelect id={id} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)}>
                  {f.options?.map((o) => (
                    <option key={o} value={o}>
                      {o || "—"}
                    </option>
                  ))}
                </NativeSelect>
                {f.hint && <p className="text-sm text-muted-foreground">{f.hint}</p>}
              </div>
            );
          case "textarea":
            return (
              <div key={f.key} className="flex flex-col gap-1.5">
                <Label htmlFor={id}>{f.label}</Label>
                <Textarea id={id} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} />
                {f.hint && <p className="text-sm text-muted-foreground">{f.hint}</p>}
              </div>
            );
          case "image":
            return <ImageField key={f.key} label={f.label} hint={f.hint} value={String(v ?? "")} onChange={(x) => set(f.key, x)} />;
          case "icon":
            return <IconField key={f.key} label={f.label} value={String(v ?? "")} onChange={(x) => set(f.key, x)} />;
          case "strings":
            return <StringsEditor key={f.key} field={f} value={Array.isArray(v) ? (v as string[]) : []} onChange={(x) => set(f.key, x)} />;
          case "list":
            return <ListEditor key={f.key} field={f} value={Array.isArray(v) ? (v as Obj[]) : []} onChange={(x) => set(f.key, x)} />;
        }
      })}
    </div>
  );
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
