"use client";

import * as React from "react";
import { Download, MessageCircle, Phone, Search, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, NativeSelect, Textarea, Label } from "@/components/ui/form-controls";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, SOURCE_LABEL, STATUS_LABEL, STATUS_STYLE, timeAgo, type Enquiry } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

type ListRes = { items: Enquiry[]; total: number; pageSize: number };

export default function EnquiriesPage() {
  const [status, setStatus] = React.useState("");
  const [source, setSource] = React.useState("");
  const [q, setQ] = React.useState("");
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [data, setData] = React.useState<ListRes | null>(null);
  const [selected, setSelected] = React.useState<Enquiry | null>(null);

  const load = React.useCallback(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (status) p.set("status", status);
    if (source) p.set("source", source);
    if (query) p.set("q", query);
    adminApi<ListRes>(`/enquiries?${p}`).then(setData).catch((e) => toast.error(e.message));
  }, [page, status, source, query]);

  React.useEffect(load, [load]);
  React.useEffect(() => {
    const t = setTimeout(() => {
      setQuery(q.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  async function updateStatus(e: Enquiry, s: string) {
    setData((d) => d && { ...d, items: d.items.map((x) => (x.id === e.id ? { ...x, status: s } : x)) });
    try {
      await adminApi(`/enquiries/${e.id}`, { method: "PATCH", json: { status: s } });
      toast.success(`${e.name} marked as ${STATUS_LABEL[s]}`);
    } catch (err) {
      toast.error((err as Error).message);
      load();
    }
  }

  async function saveNotes(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected) return;
    const notes = String(new FormData(e.currentTarget).get("notes") ?? "");
    try {
      await adminApi(`/enquiries/${selected.id}`, { method: "PATCH", json: { notes } });
      toast.success("Notes saved");
      setSelected(null);
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  }

  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Members & enquiries</h1>
          <p className="text-muted-foreground">Everyone who filled a form or messaged on WhatsApp.</p>
        </div>
        <Button asChild variant="outline">
          <a href="/api/admin/enquiries.csv">
            <Download /> Download Excel (CSV)
          </a>
        </Button>
      </div>

      <Card className="gap-5">
        <div className="grid gap-3 md:grid-cols-[1fr_12rem_12rem]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, area or ref…" className="pl-12" aria-label="Search" />
          </div>
          <NativeSelect value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))} aria-label="Filter by status">
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </NativeSelect>
          <NativeSelect value={source} onChange={(e) => (setSource(e.target.value), setPage(1))} aria-label="Filter by source">
            <option value="">All sources</option>
            {Object.entries(SOURCE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </NativeSelect>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Person</TableHead>
              <TableHead>Details</TableHead>
              <TableHead>Received</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!data && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            )}
            {data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  No one matches these filters.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((e) => (
              <TableRow key={e.id}>
                <TableCell className="min-w-48">
                  <p className="font-bold">{e.name}</p>
                  <p className="text-muted-foreground">{e.phone}</p>
                  <p className="text-xs font-bold text-plum-700">{e.refCode}</p>
                </TableCell>
                <TableCell className="min-w-64 max-w-md">
                  <p className="text-xs font-extrabold tracking-wide text-muted-foreground uppercase">
                    {e.type === "MEMBERSHIP" ? "Membership" : "Message"} · {SOURCE_LABEL[e.source]}
                    {e.ageGroup ? ` · ${e.ageGroup}` : ""}
                    {e.area ? ` · ${e.area}` : ""}
                  </p>
                  {e.interests.length > 0 && <p className="line-clamp-2">{e.interests.join(", ")}</p>}
                  {e.message && <p className="line-clamp-2 text-muted-foreground italic">“{e.message}”</p>}
                  {e.notes && (
                    <p className="line-clamp-2 text-xs text-forest-800">
                      <StickyNote className="mr-1 inline size-3" aria-hidden />
                      {e.notes}
                    </p>
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">{timeAgo(e.createdAt)}</TableCell>
                <TableCell>
                  <select
                    value={e.status}
                    onChange={(ev) => updateStatus(e, ev.target.value)}
                    aria-label={`Status for ${e.name}`}
                    className={cn("h-9 rounded-full border-0 px-3 text-sm font-extrabold cursor-pointer", STATUS_STYLE[e.status])}
                  >
                    {Object.entries(STATUS_LABEL).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button asChild size="sm" variant="whatsapp">
                      <a href={e.whatsappUrl} target="_blank" rel="noopener" aria-label={`WhatsApp ${e.name}`}>
                        <MessageCircle className="size-4" /> Reply
                      </a>
                    </Button>
                    <Button asChild size="icon" variant="ghost" className="size-9">
                      <a href={`tel:${e.phone}`} aria-label={`Call ${e.name}`}>
                        <Phone className="size-4" />
                      </a>
                    </Button>
                    <Button size="icon" variant="ghost" className="size-9" onClick={() => setSelected(e)} aria-label={`Notes for ${e.name}`}>
                      <StickyNote className="size-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {data && data.total > data.pageSize && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Page {page} of {pages} · {data.total} people
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogTitle>Notes — {selected?.name}</DialogTitle>
          <DialogDescription>Private notes for your team (call outcome, follow-up date…).</DialogDescription>
          <form onSubmit={saveNotes} className="flex flex-col gap-4">
            <Label htmlFor="notes" className="sr-only">
              Notes
            </Label>
            <Textarea id="notes" name="notes" defaultValue={selected?.notes ?? ""} rows={6} />
            <Button type="submit">Save notes</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
