"use client";

import * as React from "react";
import { Plus, Quote, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { adminApi } from "@/lib/admin-api";
import { ImageField } from "@/components/admin/fields";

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

function TeamEditor() {
  const [team, setTeam] = React.useState<Member[] | null>(null);
  const load = React.useCallback(() => adminApi<Member[]>("/team").then(setTeam).catch((e) => toast.error(e.message)), []);
  React.useEffect(() => void load(), [load]);

  async function save(e: React.FormEvent<HTMLFormElement>, m: Member | null) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      name: fd.get("name"),
      role: fd.get("role"),
      bio: fd.get("bio") || null,
      photoUrl: fd.get("photoUrl") || null,
      order: Number(fd.get("order") ?? 0),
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

  const fields = (m: Member | null) => (
    <>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`name-${m?.id ?? "new"}`}>Name</Label>
        <Input id={`name-${m?.id ?? "new"}`} name="name" defaultValue={m?.name} required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`role-${m?.id ?? "new"}`}>Role</Label>
        <Input id={`role-${m?.id ?? "new"}`} name="role" defaultValue={m?.role} required />
      </div>
      <div className="sm:col-span-2">
        <PhotoInput initial={m?.photoUrl ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor={`bio-${m?.id ?? "new"}`}>Short bio (optional)</Label>
        <Textarea id={`bio-${m?.id ?? "new"}`} name="bio" defaultValue={m?.bio ?? ""} className="min-h-20" />
      </div>
      <input type="hidden" name="order" defaultValue={m?.order ?? (team?.length ?? 0) + 1} />
    </>
  );

  return (
    <Card>
      <CardTitle>Office bearers</CardTitle>
      <CardDescription>Shown on the home and About pages.</CardDescription>
      <div className="flex flex-col gap-4">
        {team?.map((m) => (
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
        ))}
        <form onSubmit={(e) => save(e, null)} className="grid gap-3 rounded-2xl border border-dashed p-4 sm:grid-cols-2">
          <p className="font-bold sm:col-span-2">Add a team member</p>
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
          <input type="checkbox" name="isPublished" className="size-5 accent-[#3c1854]" /> Publish now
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

export default function TeamPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold text-primary">Team & stories</h1>
        <p className="text-muted-foreground">Changes appear on the website within a minute.</p>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <TeamEditor />
        <StoriesEditor />
      </div>
    </div>
  );
}
