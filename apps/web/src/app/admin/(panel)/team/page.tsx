"use client";

import * as React from "react";
import { Plus, Quote, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { adminApi } from "@/lib/admin-api";
import { ImageField, SchemaForm } from "@/components/admin/fields";
import { EDITOR_SECTIONS } from "@/components/admin/editor-schema";
import { useSiteConfig } from "@/lib/use-site-config";
import type { SiteContent } from "@/lib/content";

type Member = { id: string; name: string; role: string; bio: string | null; photoUrl: string | null; order: number };
type Story = { id: string; name: string; location: string | null; quote: string; isPublished: boolean };

/** Image picker that also posts its value with the surrounding form. */
function PhotoInput({ initial }: { initial: string }) {
  const [url, setUrl] = React.useState(initial);
  return (
    <>
      <ImageField label="Photo (optional)" value={url} onChange={setUrl} aspect="square" />
      <input type="hidden" name="photoUrl" value={url} />
    </>
  );
}

const GROUPS = [
  { value: "Core Committee", label: "Core Committee Members", start: 1 },
  { value: "Executive Committee", label: "Executive Committee Members", start: 101 },
] as const;
type Group = (typeof GROUPS)[number]["value"];

const groupOf = (m: Member): Group => (m.role === "Executive Committee" ? "Executive Committee" : "Core Committee");
const groupInfo = (g: Group) => GROUPS.find((x) => x.value === g)!;
/** Position within the group (1, 2, 3 …), stored as an overall order so Core always comes before Executive. */
const placeOf = (m: Member) => m.order - groupInfo(groupOf(m)).start + 1;

/** Name, committee and position for everyone; photo and short bio only for the Core Committee (the Executive Committee shows names only). */
function MemberFields({ m, nextPlace }: { m: Member | null; nextPlace: (g: Group) => number }) {
  const id = m?.id ?? "new";
  const [group, setGroup] = React.useState<Group>(m ? groupOf(m) : "Executive Committee");
  const [place, setPlace] = React.useState<number>(m ? placeOf(m) : nextPlace("Executive Committee"));
  return (
    <>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor={`name-${id}`}>Name</Label>
        <Input id={`name-${id}`} name="name" defaultValue={m?.name} placeholder="e.g. Mrs. Deepti Wakade" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`group-${id}`}>Committee</Label>
        <NativeSelect
          id={`group-${id}`}
          name="group"
          value={group}
          onChange={(e) => {
            const g = e.target.value as Group;
            setGroup(g);
            if (!m) setPlace(nextPlace(g));
          }}
        >
          {GROUPS.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`place-${id}`}>Position in list (1 = first)</Label>
        <Input id={`place-${id}`} name="place" type="number" min={1} max={99} value={place} onChange={(e) => setPlace(Number(e.target.value))} required />
      </div>
      {group === "Core Committee" ? (
        <>
          <div className="sm:col-span-2">
            <PhotoInput initial={m?.photoUrl ?? ""} />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label htmlFor={`bio-${id}`}>Short bio (optional)</Label>
            <Textarea id={`bio-${id}`} name="bio" defaultValue={m?.bio ?? ""} className="min-h-20" />
          </div>
        </>
      ) : (
        <p className="text-sm text-muted-foreground sm:col-span-2">Executive Committee members are shown by name only.</p>
      )}
    </>
  );
}

function TeamEditor() {
  const [team, setTeam] = React.useState<Member[] | null>(null);
  const load = React.useCallback(() => adminApi<Member[]>("/team").then(setTeam).catch((e) => toast.error(e.message)), []);
  React.useEffect(() => void load(), [load]);

  async function save(e: React.FormEvent<HTMLFormElement>, m: Member | null) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const group = String(fd.get("group") ?? "Core Committee") as Group;
    const place = Math.min(99, Math.max(1, Number(fd.get("place")) || 1));
    const body = {
      name: fd.get("name"),
      role: group,
      // only the Core Committee shows a photo and bio
      bio: group === "Core Committee" ? fd.get("bio") || null : null,
      photoUrl: group === "Core Committee" ? fd.get("photoUrl") || null : null,
      order: groupInfo(group).start + place - 1,
    };
    try {
      if (m) await adminApi(`/team/${m.id}`, { method: "PATCH", json: body });
      else {
        await adminApi("/team", { method: "POST", json: body });
        e.currentTarget.reset();
      }
      toast.success("Team updated");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  async function remove(m: Member) {
    if (!window.confirm(`Remove ${m.name} from the team?`)) return;
    await adminApi(`/team/${m.id}`, { method: "DELETE" }).catch((e) => toast.error(e.message));
    load();
  }

  const nextPlace = (g: Group) => (team?.filter((x) => groupOf(x) === g).length ?? 0) + 1;

  const fields = (m: Member | null) => <MemberFields m={m} nextPlace={nextPlace} />;

  const memberForm = (m: Member) => (
    <form key={m.id} onSubmit={(e) => save(e, m)} className="grid gap-3 rounded-2xl border p-4 sm:grid-cols-2">
      {fields(m)}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" size="sm">
          <Save className="size-4" /> Save
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => remove(m)}>
          <Trash2 className="size-4 text-destructive" /> Remove
        </Button>
      </div>
    </form>
  );

  return (
    <Card>
      <CardTitle>Core Committee &amp; Executive Committee</CardTitle>
      <CardDescription>
        Shown on the home and About pages right under “Meet our founder”: Core Committee Members first (with photo), then Executive Committee
        Members below (names only). Use “Position in list” to change the order.
      </CardDescription>
      <div className="flex flex-col gap-6">
        {GROUPS.map((g) => {
          const people = team?.filter((m) => groupOf(m) === g.value) ?? [];
          return (
            <div key={g.value} className="flex flex-col gap-4">
              <p className="font-bold text-primary">
                {g.label} <span className="font-normal text-muted-foreground">({people.length})</span>
              </p>
              {people.map(memberForm)}
            </div>
          );
        })}
        <form onSubmit={(e) => save(e, null)} className="grid gap-3 rounded-2xl border border-dashed p-4 sm:grid-cols-2">
          <p className="font-bold sm:col-span-2">Add a committee member</p>
          {fields(null)}
          <div className="sm:col-span-2">
            <Button type="submit" size="sm" variant="secondary">
              <Plus className="size-4" /> Add
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}

function StoriesEditor() {
  const [items, setItems] = React.useState<Story[] | null>(null);
  const load = React.useCallback(() => adminApi<Story[]>("/testimonials").then(setItems).catch((e) => toast.error(e.message)), []);
  React.useEffect(() => void load(), [load]);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    try {
      await adminApi("/testimonials", {
        method: "POST",
        json: { name: fd.get("name"), location: fd.get("location") || null, quote: fd.get("quote"), isPublished: fd.get("isPublished") === "on" },
      });
      form.reset();
      toast.success("Story added");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  async function toggle(s: Story) {
    await adminApi(`/testimonials/${s.id}`, { method: "PATCH", json: { isPublished: !s.isPublished } }).catch((e) => toast.error(e.message));
    load();
  }
  async function remove(s: Story) {
    if (!window.confirm("Delete this story?")) return;
    await adminApi(`/testimonials/${s.id}`, { method: "DELETE" }).catch((e) => toast.error(e.message));
    load();
  }

  return (
    <Card>
      <CardTitle>Member stories</CardTitle>
      <CardDescription>Real words from members. The section appears on the website once at least one story is published.</CardDescription>
      <ul className="flex flex-col gap-3">
        {items?.map((s) => (
          <li key={s.id} className="flex flex-col gap-2 rounded-2xl border p-4">
            <p className="flex gap-2">
              <Quote className="size-4 shrink-0 text-lavender-300" aria-hidden />
              {s.quote}
            </p>
            <p className="text-sm font-bold">
              {s.name}
              {s.location ? `, ${s.location}` : ""}
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant={s.isPublished ? "secondary" : "accent"} onClick={() => toggle(s)}>
                {s.isPublished ? "Hide from website" : "Publish"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => remove(s)} aria-label="Delete story">
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="grid gap-3 rounded-2xl border border-dashed p-4 sm:grid-cols-2">
        <p className="font-bold sm:col-span-2">Add a story</p>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="s-name">Member name</Label>
          <Input id="s-name" name="name" required />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="s-loc">Area (optional)</Label>
          <Input id="s-loc" name="location" placeholder="e.g. Dharampeth" />
        </div>
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="s-quote">What she said</Label>
          <Textarea id="s-quote" name="quote" required />
        </div>
        <label className="flex items-center gap-3 font-bold">
          <input type="checkbox" name="isPublished" className="size-5 accent-primary" /> Publish now
        </label>
        <div>
          <Button type="submit" size="sm" variant="secondary">
            <Plus className="size-4" /> Add story
          </Button>
        </div>
      </form>
    </Card>
  );
}

/** The founder's profile ("Meet our founder" on Home and About): name, designation, photo, story, highlights and quote. */
function FounderEditor() {
  const { content, update, save, dirty, saving, ready } = useSiteConfig();
  const section = EDITOR_SECTIONS.find((s) => s.key === "founder")!;
  if (!ready || !content) return <div className="h-40 animate-pulse rounded-2xl bg-white" />;
  const value = content.founder as unknown as Record<string, unknown>;
  return (
    <Card className="gap-6">
      <div>
        <CardTitle>Founder profile</CardTitle>
        <CardDescription>
          “Meet our founder” on the home and About pages. Change her name, designation (e.g. Founder), photo, story, highlights or quote, then press
          Save.
        </CardDescription>
      </div>
      <SchemaForm
        fields={section.fields}
        value={value}
        onChange={(v) => update.content({ ...content, founder: v } as unknown as SiteContent)}
      />
      <div className="flex justify-end border-t pt-5">
        <Button onClick={() => save(["content"])} disabled={saving || !dirty} size="lg">
          <Save /> {saving ? "Saving…" : dirty ? "Save founder profile" : "Saved"}
        </Button>
      </div>
    </Card>
  );
}

export default function TeamPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold text-primary">Founder, team & stories</h1>
        <p className="text-muted-foreground">Changes appear on the website within a minute.</p>
      </div>
      <FounderEditor />
      <div className="grid gap-6 xl:grid-cols-2">
        <TeamEditor />
        <StoriesEditor />
      </div>
    </div>
  );
}
