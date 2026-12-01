"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const PLUM = "var(--brand-primary)";
const GRID = "#e8e9ee";
const AXIS = "#5d6474";

function TipBox({ active, payload, label, unit }: { active?: boolean; payload?: { value: number }[]; label?: string; unit: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border bg-white px-3 py-2 text-sm shadow-lg">
      <p className="font-bold text-foreground">{label}</p>
      <p className="text-muted-foreground">
        <span className="font-extrabold text-foreground tabular-nums">{payload[0].value}</span> {unit}
      </p>
    </div>
  );
}

export function DailyChart({ data }: { data: { date: string; enquiries: number }[] }) {
  const rows = data.map((d) => ({
    ...d,
    label: new Date(d.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
  }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={rows} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="fillPlum" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PLUM} stopOpacity={0.22} />
            <stop offset="100%" stopColor={PLUM} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
        <YAxis allowDecimals={false} tick={{ fill: AXIS, fontSize: 12 }} tickLine={false} axisLine={false} />
        <Tooltip content={<TipBox unit="enquiries" />} cursor={{ stroke: PLUM, strokeOpacity: 0.3 }} />
        <Area type="monotoneX" dataKey="enquiries" stroke={PLUM} strokeWidth={2} fill="url(#fillPlum)" activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }} animationDuration={600} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function HBarChart({ data, unit, color = PLUM }: { data: { name: string; value: number }[]; unit: string; color?: string }) {
  if (!data.length) return <p className="py-10 text-center text-sm text-muted-foreground">No data yet</p>;
  return (
    <ResponsiveContainer width="100%" height={Math.max(120, data.length * 40)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap={8}>
        <XAxis type="number" hide allowDecimals={false} domain={[0, "dataMax"]} />
        <YAxis type="category" dataKey="name" width={170} tick={{ fill: "#16203a", fontSize: 13 }} tickLine={false} axisLine={false} />
        <Tooltip content={<TipBox unit={unit} />} cursor={{ fill: "#f1f2f5" }} />
        <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} maxBarSize={22} animationDuration={600} label={{ position: "right", fill: "#16203a", fontSize: 12, fontWeight: 700 }} />
      </BarChart>
    </ResponsiveContainer>
  );
}
