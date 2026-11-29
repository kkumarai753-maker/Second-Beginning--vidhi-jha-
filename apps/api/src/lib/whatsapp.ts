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
