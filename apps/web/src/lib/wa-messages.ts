// Pre-filled WhatsApp messages in one neat format, so the team understands each request at a glance.
// (The API uses the same format for messages it builds.)

type Line = [label: string, value?: string | number | null];

export function waMessage(title: string, lines: Line[] = [], footer = "_Sent from the Second Beginning website_") {
  const body = lines.filter(([, v]) => v !== undefined && v !== null && String(v).trim()).map(([k, v]) => `▪️ *${k}:* ${String(v).trim()}`);
  return [`🙏 *Namaste, Second Beginning!*`, ``, `*${title}*`, ...(body.length ? [``, ...body] : []), ``, footer].join("\n");
}

/** Ready-made messages for the floating WhatsApp helper and buttons. */
export const QUICK_MESSAGES = {
  join: waMessage("🌸 I want to become a member", [["Please share", "membership details, fee and next meet-up"]]),
  events: waMessage("📅 Upcoming events", [["Please share", "dates, venue and how to register"]]),
  fee: waMessage("💜 Membership fee & timings", [["Please share", "the membership fee and when you meet"]]),
  careers: waMessage("💼 Careers / volunteering", [["Please share", "open positions and how to apply"]]),
  general: waMessage("💬 I have a question"),
};
