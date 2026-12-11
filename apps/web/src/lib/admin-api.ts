"use client";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public issues?: Record<string, string[]>,
  ) {
    super(message);
  }
}

/** Fetch helper for the admin panel: same-origin, cookie auth, redirects to login on 401. */
export async function adminApi<T>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(`/api/admin${path}`, {
    credentials: "same-origin",
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    ...rest,
  });
  if (res.status === 401 && typeof window !== "undefined" && !/^\/(login|forgot-password|reset-password)/.test(path)) {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? "Request failed", res.status, data.issues);
  // after any change, refresh the public website straight away
  const method = (rest.method ?? "GET").toUpperCase();
  if (method !== "GET" && !/^\/(login|logout|password|media|forgot-password|reset-password|mail-settings|users\/[^/]+\/password)/.test(path)) {
    fetch("/revalidate", { method: "POST", credentials: "same-origin" }).catch(() => undefined);
  }
  return data as T;
}

export const STATUS_LABEL: Record<string, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  MEMBER: "Member",
  NOT_INTERESTED: "Not interested",
};

export const STATUS_STYLE: Record<string, string> = {
  NEW: "bg-lavender-100 text-plum-800",
  CONTACTED: "bg-amber-100 text-amber-900",
  MEMBER: "bg-forest-100 text-forest-900",
  NOT_INTERESTED: "bg-zinc-100 text-zinc-700",
};

export const SOURCE_LABEL: Record<string, string> = { WEBSITE: "Website", WHATSAPP: "WhatsApp", EVENT: "Event" };

export type Enquiry = {
  id: string;
  refCode: string;
  type: "MEMBERSHIP" | "CONTACT";
  name: string;
  phone: string;
  email: string | null;
  area: string | null;
  ageGroup: string | null;
  interests: string[];
  message: string | null;
  source: string;
  status: string;
  notes: string | null;
  createdAt: string;
  whatsappUrl?: string;
};

export function timeAgo(iso: string) {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d} d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
