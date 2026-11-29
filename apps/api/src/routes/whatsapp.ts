import { Router, type Request } from "express";
import crypto from "node:crypto";
import { prisma } from "../lib/prisma";
import { env } from "../env";
import { ah, refCode } from "../lib/util";
import { enqueue } from "../jobs/queue";

/**
 * WhatsApp Cloud API webhook.
 * Messages people send to the foundation's WhatsApp number land in the admin dashboard as enquiries.
 */
export const whatsappRouter = Router();

whatsappRouter.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && env.WHATSAPP_VERIFY_TOKEN && token === env.WHATSAPP_VERIFY_TOKEN) {
    return res.status(200).send(String(challenge));
  }
  res.sendStatus(403);
});

function validSignature(req: Request): boolean {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return true; // optional hardening, enabled when the app secret is configured
  const sig = req.headers["x-hub-signature-256"];
  const raw = (req as Request & { rawBody?: Buffer }).rawBody;
  if (typeof sig !== "string" || !raw) return false;
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex");
  return sig.length === expected.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

type WaMessage = { from: string; type: string; text?: { body: string } };
type WaContact = { wa_id: string; profile?: { name?: string } };

whatsappRouter.post(
  "/webhook",
  ah(async (req, res) => {
    if (!validSignature(req)) return res.sendStatus(401);
    res.sendStatus(200); // acknowledge quickly

    const changes = (req.body?.entry ?? []).flatMap((e: { changes?: unknown[] }) => e.changes ?? []);
    for (const ch of changes as { value?: { messages?: WaMessage[]; contacts?: WaContact[] } }[]) {
      const messages = ch.value?.messages ?? [];
      const contacts = ch.value?.contacts ?? [];
      for (const m of messages) {
        const phone = m.from.replace(/^91/, "");
        const name = contacts.find((c) => c.wa_id === m.from)?.profile?.name ?? "WhatsApp user";
        const text = m.type === "text" ? m.text?.body : `[${m.type} message]`;

        // One open enquiry per number per day; extra messages are appended as notes.
        const since = new Date(Date.now() - 24 * 3600_000);
        const open = await prisma.enquiry.findFirst({ where: { phone, source: "WHATSAPP", createdAt: { gte: since } } });
        if (open) {
          await prisma.enquiry.update({ where: { id: open.id }, data: { notes: [open.notes, text].filter(Boolean).join("\n") } });
        } else {
          const e = await prisma.enquiry.create({
            data: { refCode: refCode(), name, phone, message: text, source: "WHATSAPP", type: "CONTACT" },
          });
          await enqueue({ kind: "admin-alert", enquiryId: e.id });
        }
      }
    }
  }),
);
