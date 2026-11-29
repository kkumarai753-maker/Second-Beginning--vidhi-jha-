"use client";

import { waUrl } from "./utils";

export type SubmitResult =
  | { kind: "saved"; data: Record<string, unknown> }
  | { kind: "invalid"; error?: string; issues?: Record<string, string[]> }
  | { kind: "whatsapp"; url: string };

/**
 * POSTs to the API. If the backend is unreachable (not connected yet, offline, server error),
 * falls back to a pre-filled WhatsApp message so the visitor’s request is never lost.
 */
export async function submitWithWhatsAppFallback(
  path: string,
  body: unknown,
  fallback: { number: string; text: string },
): Promise<SubmitResult> {
  try {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const isJson = res.headers.get("content-type")?.includes("application/json");
    const data = isJson ? await res.json() : null;
    if (res.ok && data) return { kind: "saved", data };
    if (data && (res.status === 400 || res.status === 404 || res.status === 429)) {
      return { kind: "invalid", error: data.error, issues: data.issues };
    }
  } catch {
    /* network error → WhatsApp */
  }
  return { kind: "whatsapp", url: waUrl(fallback.number, fallback.text) };
}
