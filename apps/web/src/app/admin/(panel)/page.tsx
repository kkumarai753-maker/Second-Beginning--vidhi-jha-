"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, MessageCircle, Sparkles, UserCheck, Users } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DailyChart, HBarChart } from "@/components/admin/charts";
import { adminApi, SOURCE_LABEL, STATUS_LABEL, STATUS_STYLE, timeAgo, type Enquiry } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

type Overview = {
  kpis: { total: number; newWeek: number; members: number; upcoming: number; rsvps: number };
  daily: { date: string; enquiries: number }[];
  byStatus: { name: string; value: number }[];
  bySource: { name: string; value: number }[];
  byInterest: { name: string; value: number }[];
  byArea: { name: string; value: number }[];
  recent: Enquiry[];
  notifications: { id: string; kind: string; to: string; status: string; detail: string | null; createdAt: string }[];
};

const NOTIF_STYLE: Record<string, string> = {
  SENT: "bg-forest-100 text-forest-900",
  SKIPPED: "bg-zinc-100 text-zinc-700",
  FAILED: "bg-red-100 text-red-800",
  QUEUED: "bg-lavender-100 text-plum-800",
};

export default function DashboardPage() {
  const [data, setData] = React.useState<Overview | null>(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    const load = () => adminApi<Overview>("/overview").then(setData).catch((e) => setError(e.message));
    load();
    const t = setInterval(load, 30_000); // live refresh
    return () => clearInterval(t);
  }, []);

  if (error) return <p className="text-destructive">{error}</p>;
  if (!data)
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    );

  const kpis = [
    { label: "Total enquiries", value: data.kpis.total, icon: Users },
    { label: "New this week", value: data.kpis.newWeek, icon: Sparkles },
    { label: "Members", value: data.kpis.members, icon: UserCheck },
    { label: "Event registrations", value: data.kpis.rsvps, icon: CalendarDays },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Namaste! Here’s how things are going</h1>
          <p className="text-muted-foreground">Updates automatically every 30 seconds.</p>
        </div>
        <Button asChild>
          <Link href="/admin/enquiries">
            Open enquiries <ArrowRight />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="flex-row items-center gap-4 p-5">
            <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
              <Icon className="size-6" aria-hidden />
            </span>
            <div>
              <p className="font-serif text-3xl leading-none font-semibold tabular-nums">{value}</p>
              <p className="text-sm font-semibold text-muted-foreground">{label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle>Enquiries — last 30 days</CardTitle>
          <DailyChart data={data.daily} />
        </Card>
        <Card>
          <CardTitle>Where enquiries come from</CardTitle>
          <HBarChart data={data.bySource.map((s) => ({ name: SOURCE_LABEL[s.name] ?? s.name, value: s.value }))} unit="enquiries" />
          <CardTitle className="pt-2">Pipeline</CardTitle>
          <HBarChart data={data.byStatus.map((s) => ({ name: STATUS_LABEL[s.name] ?? s.name, value: s.value }))} unit="people" color="var(--brand-secondary)" />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Most wanted activities</CardTitle>
          <HBarChart data={data.byInterest.slice(0, 8)} unit="people interested" />
        </Card>
        <Card>
          <CardTitle>Top areas in Nagpur</CardTitle>
          <HBarChart data={data.byArea} unit="people" color="var(--brand-secondary)" />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="flex items-center justify-between">
            <CardTitle>Latest enquiries</CardTitle>
            <Link href="/admin/enquiries" className="text-sm font-bold text-primary hover:underline">
              See all
            </Link>
          </div>
          {data.recent.length === 0 && <p className="text-muted-foreground">No enquiries yet — share the website link!</p>}
          <ul className="flex flex-col divide-y">
            {data.recent.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-bold">
                    {e.name} <span className="font-normal text-muted-foreground">· {e.phone}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {SOURCE_LABEL[e.source]} · {e.type === "MEMBERSHIP" ? "Membership" : "Message"} · {timeAgo(e.createdAt)}
                  </p>
                </div>
                <span className={cn("rounded-full px-3 py-1 text-xs font-extrabold", STATUS_STYLE[e.status])}>{STATUS_LABEL[e.status]}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="size-5 text-whatsapp" aria-hidden /> WhatsApp automation log
          </CardTitle>
          {data.notifications.length === 0 && <p className="text-muted-foreground">Nothing sent yet.</p>}
          <ul className="flex flex-col gap-3">
            {data.notifications.map((n) => (
              <li key={n.id} className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-bold">{n.kind.replace("-", " ")}</p>
                  <p className="truncate text-muted-foreground" title={n.detail ?? ""}>
                    {n.to} · {timeAgo(n.createdAt)}
                  </p>
                </div>
                <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold", NOTIF_STYLE[n.status])}>{n.status}</span>
              </li>
            ))}
          </ul>
          {data.notifications.some((n) => n.status === "SKIPPED") && (
            <p className="rounded-xl bg-lavender-50 p-3 text-sm text-muted-foreground">
              “Skipped” means automatic WhatsApp messages aren’t switched on yet. Click-to-chat buttons work already.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
