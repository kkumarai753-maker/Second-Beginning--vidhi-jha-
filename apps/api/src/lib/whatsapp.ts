import { env, whatsappCloudEnabled } from "../env";

/** Normalise an Indian mobile to WhatsApp's international format (digits only, with 91). */
export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

/** Click-to-chat link (works with or without the Cloud API). */
export function waLink(phone: string, text: string): string {
  const n = phone ? toWhatsAppNumber(phone) : "";
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

type SendResult = { status: "SENT" | "SKIPPED" | "FAILED"; detail: string };

async function callCloudApi(body: Record<string, unknown>): Promise<SendResult> {
  if (!whatsappCloudEnabled) {
    return { status: "SKIPPED", detail: "WhatsApp Cloud API not configured (WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID)" };
  }
  const res = await fetch(`https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", ...body }),
  });
  const text = await res.text();
  if (!res.ok) return { status: "FAILED", detail: `${res.status}: ${text.slice(0, 400)}` };
  return { status: "SENT", detail: text.slice(0, 400) };
}

/**
 * Business-initiated messages must use an approved template.
 * Template expected body: "Namaste {{1}}! Welcome to Second Beginning... Your reference is {{2}}."
 */
export function sendTemplate(to: string, params: string[]): Promise<SendResult> {
  if (!env.WHATSAPP_WELCOME_TEMPLATE) {
    return Promise.resolve({ status: "SKIPPED", detail: "WHATSAPP_WELCOME_TEMPLATE not set" });
  }
  return callCloudApi({
    to: toWhatsAppNumber(to),
    type: "template",
    template: {
      name: env.WHATSAPP_WELCOME_TEMPLATE,
      language: { code: env.WHATSAPP_TEMPLATE_LANG },
      components: [{ type: "body", parameters: params.map((p) => ({ type: "text", text: p })) }],
    },
  });
}

/** Free-form text — only delivered inside the 24h customer-service window (e.g. admin alerts to a number that messaged recently). */
export function sendText(to: string, text: string): Promise<SendResult> {
  return callCloudApi({ to: toWhatsAppNumber(to), type: "text", text: { body: text } });
}

/* ---------- Pre-filled WhatsApp message formats (clear at a glance for the team) ---------- */

type Line = [label: string, value?: string | null];

/** Builds a neat WhatsApp message: bold title, one detail per line, reference at the end. */
export function formatWaMessage(title: string, lines: Line[], footer?: string): string {
  const body = lines.filter(([, v]) => v && String(v).trim()).map(([k, v]) => `▪️ *${k}:* ${String(v).trim()}`);
  return [`🙏 *Namaste, Second Beginning!*`, ``, `*${title}*`, ``, ...body, ``, footer ?? `_Sent from the Second Beginning website_`].join("\n");
}

export const waTemplates = {
  membership: (e: { name: string; phone: string; area?: string | null; ageGroup?: string | null; interests?: string[]; message?: string | null; refCode: string }) =>
    formatWaMessage("🌸 New membership request", [
      ["Name", e.name],
      ["Mobile", e.phone],
      ["Area", e.area],
      ["Age group", e.ageGroup],
      ["Interests", e.interests?.join(", ")],
      ["Message", e.message],
      ["Reference", e.refCode],
    ]),
  contact: (e: { name: string; phone: string; email?: string | null; message?: string | null; refCode: string }) =>
    formatWaMessage("💬 New enquiry", [
      ["Name", e.name],
      ["Mobile", e.phone],
      ["Email", e.email],
      ["Message", e.message],
      ["Reference", e.refCode],
    ]),
  rsvp: (r: { name: string; phone: string; guests: number; event: string; when?: string | null }) =>
    formatWaMessage("📅 Event registration", [
      ["Event", r.event],
      ["Date", r.when],
      ["Name", r.name],
      ["Mobile", r.phone],
      ["Coming with", r.guests ? `${r.guests} friend(s)` : "Just me"],
    ]),
  application: (a: { name: string; phone: string; email?: string | null; experience?: string | null; job: string; refCode: string }) =>
    formatWaMessage("💼 Job application", [
      ["Position", a.job],
      ["Name", a.name],
      ["Mobile", a.phone],
      ["Email", a.email],
      ["Experience", a.experience],
      ["Reference", a.refCode],
    ]),
  /** Admin → member reply starter */
  reply: (name: string, ref: string) =>
    `🙏 Namaste ${name.split(" ")[0]} ji,\n\nThank you for reaching out to *Second Beginning Welfare Foundation* (ref ${ref}).\n\n`,
};
