"use client";

import * as React from "react";
import { CalendarPlus, Eye, EyeOff, MessageCircle, Pencil, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { adminApi, ApiError } from "@/lib/admin-api";
import { formatEventDate } from "@/lib/utils";

type AdminEvent = {
  id: string;
  title: string;
  description: string;
  category: string;
  startsAt: string | null;
  venue: string | null;
  imageUrl: string | null;
  isPublished: boolean;
  rsvpCount: number;
};
type Rsvp = { id: string; name: string; phone: string; guests: number; createdAt: string; whatsappUrl: string };

const PHOTOS = [
  { url: "/images/members-together.jpg", label: "Members together" },
  { url: "/images/meri-kahani-gathering.jpg", label: "Meri Kahani gathering" },
  { url: "/images/core-committee-award.jpg", label: "Core committee" },
  { url: "/images/celebration-dance.jpg", label: "Celebration dance" },
  { url: "/images/joyful-moments.jpg", label: "Joyful moments" },
  { url: "/images/lamp-lighting.jpg", label: "Lamp lighting" },
  { url: "/images/speaker-on-stage.jpg", label: "Speaker on stage" },
  { url: "/images/audience-smiles.jpg", label: "Audience" },
];

/** ISO → value for <input type="datetime-local"> in IST */
function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 5.5 * 3600_000);
  return d.toISOString().slice(0, 16);
}

export default function EventsAdminPage() {
  const [events, setEvents] = React.useState<AdminEvent[] | null>(null);
  const [editing, setEditing] = React.useState<AdminEvent | "new" | null>(null);
  const [rsvpFor, setRsvpFor] = React.useState<AdminEvent | null>(null);
  const [rsvps, setRsvps] = React.useState<Rsvp[] | null>(null);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    adminApi<AdminEvent[]>("/events").then(setEvents).catch((e) => toast.error(e.message));
  }, []);
  React.useEffect(load, [load]);

  React.useEffect(() => {
    if (!rsvpFor) return;
    setRsvps(null);
    adminApi<Rsvp[]>(`/events/${rsvpFor.id}/rsvps`).then(setRsvps).catch((e) => toast.error(e.message));
  }, [rsvpFor]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const local = String(fd.get("startsAt") ?? "");
    const body = {
      title: fd.get("title"),
      description: fd.get("description"),
      category: fd.get("category"),
      venue: fd.get("venue") || null,
      imageUrl: fd.get("imageUrl") || null,
      startsAt: local ? `${local}:00+05:30` : null,
      isPublished: fd.get("isPublished") === "on",
    };
    setSaving(true);
    try {
      if (editing === "new") await adminApi("/events", { method: "POST", json: body });
      else if (editing) await adminApi(`/events/${editing.id}`, { method: "PATCH", json: body });
      toast.success("Event saved — it’s live on the website within a minute");
      setEditing(null);
      load();
    } catch (err) {
      const issues = err instanceof ApiError && err.issues ? Object.entries(err.issues).map(([k, v]) => `${k}: ${v[0]}`).join(", ") : "";
      toast.error(issues || (err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(ev: AdminEvent) {
    if (!window.confirm(`Delete “${ev.title}”? Registrations for it will also be removed.`)) return;
    try {
      await adminApi(`/events/${ev.id}`, { method: "DELETE" });
      toast.success("Event deleted");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  const current = editing && editing !== "new" ? editing : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Events</h1>
          <p className="text-muted-foreground">Add a date and venue — registered members get a WhatsApp reminder a day before.</p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <CalendarPlus /> New event
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {events?.map((ev) => {
          const d = formatEventDate(ev.startsAt);
          return (
            <Card key={ev.id} className="gap-3">
              <div className="flex items-center justify-between gap-2">
                <Badge>{ev.category}</Badge>
                {ev.isPublished ? (
                  <span className="flex items-center gap-1 text-sm font-bold text-forest-800">
                    <Eye className="size-4" aria-hidden /> Live
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-sm font-bold text-muted-foreground">
                    <EyeOff className="size-4" aria-hidden /> Hidden
                  </span>
                )}
              </div>
              <h2 className="text-xl font-semibold">{ev.title}</h2>
              <p className="text-sm text-muted-foreground">{d ? d.full : "Date to be announced"}</p>
              {ev.venue && <p className="text-sm">{ev.venue}</p>}
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <Button size="sm" variant="secondary" onClick={() => setRsvpFor(ev)}>
                  <Users className="size-4" /> {ev.rsvpCount} registered
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(ev)}>
                  <Pencil className="size-4" /> Edit
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(ev)} aria-label={`Delete ${ev.title}`}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </Card>
          );
        })}
        {events?.length === 0 && <p className="text-muted-foreground">No events yet.</p>}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>{editing === "new" ? "New event" : "Edit event"}</DialogTitle>
          <form key={current?.id ?? "new"} onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={current?.title} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Category</Label>
              <Input id="category" name="category" defaultValue={current?.category ?? "Networking"} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="startsAt">Date & time (IST)</Label>
              <Input id="startsAt" name="startsAt" type="datetime-local" defaultValue={toLocalInput(current?.startsAt ?? null)} />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="venue">Venue</Label>
              <Input id="venue" name="venue" defaultValue={current?.venue ?? ""} placeholder="e.g. Community hall, Jaitala" />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" defaultValue={current?.description} required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="imageUrl">Photo</Label>
              <NativeSelect id="imageUrl" name="imageUrl" defaultValue={current?.imageUrl ?? PHOTOS[0].url}>
                {PHOTOS.map((p) => (
                  <option key={p.url} value={p.url}>
                    {p.label}
                  </option>
                ))}
                {current?.imageUrl && !PHOTOS.some((p) => p.url === current.imageUrl) && <option value={current.imageUrl}>Current photo</option>}
              </NativeSelect>
            </div>
            <label className="flex items-center gap-3 self-end rounded-xl border p-3 font-bold">
              <input type="checkbox" name="isPublished" defaultChecked={current?.isPublished ?? true} className="size-5 accent-[#3c1854]" />
              Show on website
            </label>
            <Button type="submit" size="lg" className="sm:col-span-2" disabled={saving}>
              {saving ? "Saving…" : "Save event"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!rsvpFor} onOpenChange={(o) => !o && setRsvpFor(null)}>
        <DialogContent className="max-w-xl">
          <DialogTitle>Registrations — {rsvpFor?.title}</DialogTitle>
          <DialogDescription>{rsvps ? `${rsvps.length} registered, ${rsvps.reduce((s, r) => s + r.guests, 0)} guests` : "Loading…"}</DialogDescription>
          <ul className="flex flex-col divide-y">
            {rsvps?.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-bold">{r.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {r.phone}
                    {r.guests ? ` · +${r.guests} guest${r.guests > 1 ? "s" : ""}` : ""}
                  </p>
                </div>
                <Button asChild size="sm" variant="whatsapp">
                  <a href={r.whatsappUrl} target="_blank" rel="noopener">
                    <MessageCircle className="size-4" /> Message
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}
