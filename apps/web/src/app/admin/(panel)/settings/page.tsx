"use client";

import * as React from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form-controls";
import { adminApi } from "@/lib/admin-api";

type S = Record<string, string>;

const GROUPS: { title: string; text: string; fields: { key: string; label: string; hint?: string; long?: boolean }[] }[] = [
  {
    title: "WhatsApp & contact",
    text: "Used by every WhatsApp button on the website.",
    fields: [
      { key: "whatsappNumber", label: "WhatsApp number", hint: "With country code, e.g. 9198XXXXXXXX" },
      { key: "phone", label: "Phone number shown on website" },
      { key: "email", label: "Email" },
      { key: "address", label: "Office address", long: true },
      { key: "mapEmbedUrl", label: "Google Maps embed link (optional)", hint: "Google Maps → Share → Embed a map → copy the src link" },
    ],
  },
  {
    title: "Membership & message",
    text: "Shown on the Join page and home page.",
    fields: [
      { key: "membershipFee", label: "Membership fee", hint: "e.g. ₹1,200 per year — leave empty to hide" },
      { key: "directorMessage", label: "Director’s message", hint: "Appears with the Director’s name on the home and About pages", long: true },
    ],
  },
  {
    title: "Social media",
    text: "Full links, e.g. https://instagram.com/…",
    fields: [
      { key: "instagram", label: "Instagram" },
      { key: "facebook", label: "Facebook" },
      { key: "youtube", label: "YouTube" },
    ],
  },
  {
    title: "Registration",
    text: "From the Certificate of Incorporation and NGO DARPAN.",
    fields: [
      { key: "cin", label: "CIN" },
      { key: "darpan", label: "NGO DARPAN ID" },
    ],
  },
];

export default function SettingsPage() {
  const [values, setValues] = React.useState<S | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    adminApi<S>("/settings").then(setValues).catch((e) => toast.error(e.message));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!values) return;
    setSaving(true);
    try {
      await adminApi("/settings", { method: "PUT", json: values });
      toast.success("Settings saved — the website updates within a minute");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!values) return <div className="h-96 animate-pulse rounded-2xl bg-white" />;

  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-primary">Website settings</h1>
          <p className="text-muted-foreground">Update contact details and text without touching any code.</p>
        </div>
        <Button type="submit" disabled={saving}>
          <Save /> {saving ? "Saving…" : "Save all"}
        </Button>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {GROUPS.map((g) => (
          <Card key={g.title}>
            <CardTitle>{g.title}</CardTitle>
            <CardDescription>{g.text}</CardDescription>
            <div className="flex flex-col gap-4">
              {g.fields.map((f) => (
                <div key={f.key} className="flex flex-col gap-1.5">
                  <Label htmlFor={f.key}>{f.label}</Label>
                  {f.long ? (
                    <Textarea id={f.key} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
                  ) : (
                    <Input id={f.key} value={values[f.key] ?? ""} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
                  )}
                  {f.hint && <p className="text-sm text-muted-foreground">{f.hint}</p>}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </form>
  );
}
