import { prisma } from "../lib/prisma";
import { env } from "../env";
import { sendTemplate, sendText } from "../lib/whatsapp";

export type JobData =
  | { kind: "member-welcome"; enquiryId: string }
  | { kind: "admin-alert"; enquiryId: string }
  | { kind: "event-reminder"; rsvpId: string };

/** Executes one notification job and records the outcome in NotificationLog. */
export async function processJob(data: JobData): Promise<void> {
  switch (data.kind) {
    case "member-welcome": {
      const e = await prisma.enquiry.findUnique({ where: { id: data.enquiryId } });
      if (!e || !e.whatsappOptIn) return;
      const r = await sendTemplate(e.phone, [e.name.split(" ")[0], e.refCode]);
      await log("member-welcome", e.phone, r.status, r.detail);
      return;
    }
    case "admin-alert": {
      const e = await prisma.enquiry.findUnique({ where: { id: data.enquiryId } });
      if (!e) return;
      if (!env.ADMIN_WHATSAPP_NUMBER) {
        await log("admin-alert", "-", "SKIPPED", "ADMIN_WHATSAPP_NUMBER not set");
        return;
      }
      const text =
        `New ${e.type === "MEMBERSHIP" ? "membership request" : "message"} (${e.refCode})\n` +
        `${e.name} · ${e.phone}${e.area ? ` · ${e.area}` : ""}\n` +
        (e.interests.length ? `Interests: ${e.interests.join(", ")}\n` : "") +
        (e.message ? `“${e.message}”` : "");
      const r = await sendText(env.ADMIN_WHATSAPP_NUMBER, text);
      await log("admin-alert", env.ADMIN_WHATSAPP_NUMBER, r.status, r.detail);
      return;
    }
    case "event-reminder": {
      const rsvp = await prisma.eventRsvp.findUnique({ where: { id: data.rsvpId }, include: { event: true } });
      if (!rsvp || !rsvp.event.startsAt) return;
      const when = rsvp.event.startsAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
      const r = await sendText(
        rsvp.phone,
        `Namaste ${rsvp.name.split(" ")[0]}! Reminder: ${rsvp.event.title} is on ${when}${rsvp.event.venue ? ` at ${rsvp.event.venue}` : ""}. See you there — Second Beginning`,
      );
      await log("event-reminder", rsvp.phone, r.status, r.detail);
      return;
    }
  }
}

async function log(kind: string, to: string, status: "SENT" | "SKIPPED" | "FAILED", detail: string) {
  await prisma.notificationLog.create({ data: { kind, to, status, detail } });
  console.log(`[job] ${kind} → ${to}: ${status}`);
}
