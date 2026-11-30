"use client";

import * as React from "react";
import { BriefcaseBusiness, ExternalLink, Eye, EyeOff, MessageCircle, Pencil, Phone, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { adminApi, ApiError } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

type Job = {
  id: string;
  title: string;
  type: string;
  location: string;
  description: string;
  requirements: string;
  lastDate: string | null;
  isOpen: boolean;
  createdAt: string;
  applicationCount: number;
};
type Application = {
  id: string;
  refCode: string;
  jobId: string;
  jobTitle: string;
  name: string;
  phone: string;
  email: string | null;
  experience: string | null;
  message: string | null;
  resumeUrl: string | null;
  status: string;
  createdAt: string;
  whatsappUrl: string;
};

const TYPES = ["Full-time", "Part-time", "Internship", "Volunteer", "Freelance / Contract"];
const STATUSES: { value: string; label: string; tone: string }[] = [
  { value: "NEW", label: "New", tone: "bg-lavender-100 text-plum-800" },
  { value: "SHORTLISTED", label: "Shortlisted", tone: "bg-amber-100 text-amber-900" },
  { value: "CONTACTED", label: "Contacted", tone: "bg-sky-100 text-sky-900" },
  { value: "SELECTED", label: "Selected", tone: "bg-forest-100 text-forest-900" },
  { value: "REJECTED", label: "Not selected", tone: "bg-muted text-muted-foreground" },
];
const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default function CareersAdminPage() {
  const [jobs, setJobs] = React.useState<Job[] | null>(null);
  const [apps, setApps] = React.useState<Application[] | null>(null);
  const [editing, setEditing] = React.useState<Job | "new" | null>(null);
  const [filter, setFilter] = React.useState("all");
  const [tab, setTab] = React.useState("vacancies");
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(() => {
    adminApi<Job[]>("/jobs").then(setJobs).catch((e) => toast.error(e.message));
    adminApi<Application[]>("/applications").then(setApps).catch((e) => toast.error(e.message));
  }, []);
  React.useEffect(load, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      title: String(fd.get("title") ?? ""),
      type: String(fd.get("type") ?? "Full-time"),
      location: String(fd.get("location") ?? "Nagpur"),
      description: String(fd.get("description") ?? ""),
      requirements: String(fd.get("requirements") ?? ""),
      lastDate: fd.get("lastDate") ? `${fd.get("lastDate")}T23:59:00+05:30` : null,
      isOpen: fd.get("isOpen") === "on",
    };
    setSaving(true);
    try {
      if (editing === "new") await adminApi("/jobs", { method: "POST", json: body });
      else if (editing) await adminApi(`/jobs/${editing.id}`, { method: "PATCH", json: body });
      toast.success(body.isOpen ? "Vacancy saved — it’s live on the Careers page" : "Vacancy saved (hidden from website)");
      setEditing(null);
      load();
    } catch (err) {
      const issues = err instanceof ApiError && err.issues ? Object.entries(err.issues).map(([k, v]) => `${k}: ${v[0]}`).join(", ") : "";
      toast.error(issues || (err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(job: Job) {
    try {
      await adminApi(`/jobs/${job.id}`, { method: "PATCH", json: { isOpen: !job.isOpen } });
      toast.success(job.isOpen ? "Vacancy closed — hidden from website" : "Vacancy reopened — live on website");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  async function remove(job: Job) {
    if (!window.confirm(`Delete “${job.title}”? Its ${job.applicationCount} application(s) will also be deleted. To keep them, close the vacancy instead.`)) return;
    try {
      await adminApi(`/jobs/${job.id}`, { method: "DELETE" });
      toast.success("Vacancy deleted");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  async function setStatus(a: Application, status: string) {
    setApps((list) => list?.map((x) => (x.id === a.id ? { ...x, status } : x)) ?? null);
    try {
      await adminApi(`/applications/${a.id}`, { method: "PATCH", json: { status } });
    } catch (err) {
      toast.error((err as Error).message);
      load();
    }
  }

  const current = editing && editing !== "new" ? editing : null;
  const shown = apps?.filter((a) => filter === "all" || a.jobId === filter);
  const newCount = apps?.filter((a) => a.status === "NEW").length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Careers</h1>
          <p className="text-muted-foreground">Post vacancies for the website’s Careers page and follow up with applicants.</p>
        </div>
        <Button onClick={() => setEditing("new")}>
          <Plus /> New vacancy
        </Button>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="vacancies">Vacancies {jobs ? `(${jobs.length})` : ""}</TabsTrigger>
          <TabsTrigger value="applications">
            Applications {apps ? `(${apps.length})` : ""}
            {newCount > 0 && <span className="ml-1.5 rounded-full bg-primary px-2 py-0.5 text-xs text-white">{newCount} new</span>}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="vacancies">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {jobs?.map((job) => (
              <Card key={job.id} className="gap-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge>{job.type}</Badge>
                  {job.isOpen ? (
                    <span className="flex items-center gap-1 text-sm font-bold text-forest-800">
                      <Eye className="size-4" aria-hidden /> Live
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-sm font-bold text-muted-foreground">
                      <EyeOff className="size-4" aria-hidden /> Closed
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-semibold">{job.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {job.location} · {job.lastDate ? `Apply by ${fmt(job.lastDate)}` : "Open until filled"}
                </p>
                <p className="line-clamp-3 text-sm">{job.description}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setFilter(job.id);
                      setTab("applications");
                    }}
                  >
                    <Users className="size-4" /> {job.applicationCount} applied
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing(job)}>
                    <Pencil className="size-4" /> Edit
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => toggle(job)}>
                    {job.isOpen ? <EyeOff className="size-4" /> : <Eye className="size-4" />} {job.isOpen ? "Close" : "Reopen"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(job)} aria-label={`Delete ${job.title}`}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
            {jobs?.length === 0 && (
              <Card className="items-start gap-3 md:col-span-2 xl:col-span-3">
                <BriefcaseBusiness className="size-10 text-plum-700" aria-hidden />
                <h2 className="text-xl font-semibold">No vacancies yet</h2>
                <p className="text-muted-foreground">Click “New vacancy” to post your first opening. It appears on the website’s Careers page right away.</p>
              </Card>
            )}
            {!jobs && <div className="h-48 animate-pulse rounded-2xl bg-white md:col-span-2 xl:col-span-3" />}
          </div>
        </TabsContent>

        <TabsContent value="applications">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Label htmlFor="job-filter">Show</Label>
              <NativeSelect id="job-filter" value={filter} onChange={(e) => setFilter(e.target.value)} className="w-auto min-w-60">
                <option value="all">All vacancies</option>
                {jobs?.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </NativeSelect>
            </div>
            {shown?.map((a) => {
              const st = STATUSES.find((s) => s.value === a.status) ?? STATUSES[0];
              return (
                <Card key={a.id} className="gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold">{a.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {a.jobTitle} · {fmt(a.createdAt)} · Ref {a.refCode}
                      </p>
                    </div>
                    <span className={cn("rounded-full px-3 py-1 text-sm font-bold", st.tone)}>{st.label}</span>
                  </div>
                  <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="inline font-bold">Mobile: </dt>
                      <dd className="inline">{a.phone}</dd>
                    </div>
                    {a.email && (
                      <div>
                        <dt className="inline font-bold">Email: </dt>
                        <dd className="inline break-all">{a.email}</dd>
                      </div>
                    )}
                    {a.experience && (
                      <div className="sm:col-span-2">
                        <dt className="inline font-bold">Experience: </dt>
                        <dd className="inline">{a.experience}</dd>
                      </div>
                    )}
                    {a.message && (
                      <div className="sm:col-span-2">
                        <dt className="inline font-bold">Message: </dt>
                        <dd className="inline whitespace-pre-line">{a.message}</dd>
                      </div>
                    )}
                  </dl>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button asChild size="sm" variant="whatsapp">
                      <a href={a.whatsappUrl} target="_blank" rel="noopener">
                        <MessageCircle className="size-4" /> WhatsApp
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="secondary">
                      <a href={`tel:${a.phone.replace(/[^\d+]/g, "")}`}>
                        <Phone className="size-4" /> Call
                      </a>
                    </Button>
                    {a.resumeUrl && (
                      <Button asChild size="sm" variant="ghost">
                        <a href={a.resumeUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="size-4" /> Resume
                        </a>
                      </Button>
                    )}
                    <NativeSelect aria-label={`Status for ${a.name}`} value={a.status} onChange={(e) => setStatus(a, e.target.value)} className="ml-auto h-10 w-auto">
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                </Card>
              );
            })}
            {shown?.length === 0 && <p className="text-muted-foreground">No applications yet.</p>}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogTitle>{editing === "new" ? "New vacancy" : "Edit vacancy"}</DialogTitle>
          <DialogDescription>Write it simply — visitors can apply from the website or on WhatsApp.</DialogDescription>
          <form key={current?.id ?? "new"} onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="j-title">Job title</Label>
              <Input id="j-title" name="title" defaultValue={current?.title} placeholder="e.g. Event Coordinator" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="j-type">Type</Label>
              <NativeSelect id="j-type" name="type" defaultValue={current?.type ?? "Full-time"}>
                {[...new Set([...TYPES, current?.type ?? "Full-time"])].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </NativeSelect>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="j-loc">Location</Label>
              <Input id="j-loc" name="location" defaultValue={current?.location ?? "Nagpur"} required />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="j-desc">About the role</Label>
              <Textarea id="j-desc" name="description" rows={5} defaultValue={current?.description} required />
            </div>
            <div className="flex flex-col gap-2 sm:col-span-2">
              <Label htmlFor="j-req">Requirements (one per line)</Label>
              <Textarea id="j-req" name="requirements" rows={4} defaultValue={current?.requirements} placeholder={"Good communication in Hindi & English\nComfortable with WhatsApp & social media"} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="j-last">Last date to apply (optional)</Label>
              <Input id="j-last" name="lastDate" type="date" defaultValue={current?.lastDate ? new Date(new Date(current.lastDate).getTime() + 5.5 * 3600_000).toISOString().slice(0, 10) : ""} />
            </div>
            <label className="flex items-center gap-3 self-end rounded-xl border p-3 font-bold">
              <input type="checkbox" name="isOpen" defaultChecked={current?.isOpen ?? true} className="size-5 accent-[#3c1854]" />
              Show on website
            </label>
            <Button type="submit" size="lg" className="sm:col-span-2" disabled={saving}>
              {saving ? "Saving…" : "Save vacancy"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
