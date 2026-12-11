import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { env } from "../env";
import { prisma } from "./prisma";

/**
 * Outgoing email for admin password resets.
 * Settings come from env (SMTP_*) or, if those are empty, from Admin → Account & admins
 * (stored in the Setting table under "mail", with the password encrypted using JWT_SECRET).
 */
export type MailConfig = { host: string; port: number; user: string; pass: string; fromName: string };
export type MailConfigPublic = { configured: boolean; source: "env" | "admin" | null; host: string; port: number; user: string; fromName: string };

const MAIL_KEY = "mail";
const key = crypto.createHash("sha256").update(`${env.JWT_SECRET}:mail-settings`).digest();

export function encryptSecret(plain: string) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

export function decryptSecret(blob: string) {
  const [iv, tag, data] = blob.split(".").map((p) => Buffer.from(p, "base64url"));
  const d = crypto.createDecipheriv("aes-256-gcm", key, iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString("utf8");
}

type Stored = { host: string; port: number; user: string; passEnc: string; fromName: string };

async function readStored(): Promise<Stored | null> {
  const row = await prisma.setting.findUnique({ where: { key: MAIL_KEY } });
  if (!row?.value) return null;
  try {
    return JSON.parse(row.value) as Stored;
  } catch {
    return null;
  }
}

export async function getMailConfig(): Promise<{ config: MailConfig | null; source: "env" | "admin" | null }> {
  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
    return { config: { host: env.SMTP_HOST, port: env.SMTP_PORT, user: env.SMTP_USER, pass: env.SMTP_PASS, fromName: env.MAIL_FROM_NAME }, source: "env" };
  }
  const s = await readStored();
  if (!s?.host || !s.user || !s.passEnc) return { config: null, source: null };
  try {
    return { config: { host: s.host, port: s.port, user: s.user, pass: decryptSecret(s.passEnc), fromName: s.fromName || "Second Beginning" }, source: "admin" };
  } catch {
    return { config: null, source: null }; // JWT_SECRET changed — needs to be saved again
  }
}

export async function getMailConfigPublic(): Promise<MailConfigPublic> {
  const { config, source } = await getMailConfig();
  const stored = source === "env" ? null : await readStored();
  return {
    configured: Boolean(config),
    source,
    host: config?.host ?? stored?.host ?? "smtp.gmail.com",
    port: config?.port ?? stored?.port ?? 465,
    user: config?.user ?? stored?.user ?? "",
    fromName: config?.fromName ?? stored?.fromName ?? "Second Beginning",
  };
}

function transport(c: MailConfig) {
  // Gmail-friendly defaults: port 465 = SSL; 587 = STARTTLS
  return nodemailer.createTransport({
    host: c.host,
    port: c.port,
    secure: c.port === 465,
    auth: { user: c.user, pass: c.pass },
    // never let a slow or silent mail server hang the request (serverless functions have a time limit)
    connectionTimeout: 6_000,
    greetingTimeout: 6_000,
    socketTimeout: 10_000,
  });
}

/** Checks the login works, then saves it (password encrypted). Keeps the old password when none is given. */
export async function saveMailConfig(input: { host: string; port: number; user: string; pass?: string; fromName: string }) {
  const prev = await readStored();
  const pass = input.pass ? input.pass.replace(/\s+/g, "") : prev?.passEnc ? decryptSecret(prev.passEnc) : "";
  if (!pass) throw Object.assign(new Error("Please enter the app password"), { status: 400 });
  const cfg: MailConfig = { host: input.host, port: input.port, user: input.user, pass, fromName: input.fromName };
  try {
    await transport(cfg).verify();
  } catch (e) {
    throw Object.assign(new Error(`Could not sign in to the email server: ${(e as Error).message}`), { status: 400 });
  }
  const value: Stored = { host: cfg.host, port: cfg.port, user: cfg.user, passEnc: encryptSecret(pass), fromName: cfg.fromName };
  await prisma.setting.upsert({ where: { key: MAIL_KEY }, update: { value: JSON.stringify(value) }, create: { key: MAIL_KEY, value: JSON.stringify(value) } });
}

export async function clearMailConfig() {
  await prisma.setting.deleteMany({ where: { key: MAIL_KEY } });
}

export async function sendMail(msg: { to: string; subject: string; html: string; text: string }) {
  const { config } = await getMailConfig();
  if (!config) throw new Error("Email sending is not set up");
  await transport(config).sendMail({ from: { name: config.fromName, address: config.user }, ...msg });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Simple, email-client-safe branded message with one button. */
export function brandedEmail({ title, intro, button, link, outro }: { title: string; intro: string; button: string; link: string; outro: string }) {
  const html = `<!doctype html><html><body style="margin:0;background:#fbf8f3;font-family:Arial,Helvetica,sans-serif;color:#16203a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf8f3;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;border:1px solid #eee7da">
<tr><td style="background:#0c1c38;border-radius:16px 16px 0 0;padding:22px 28px;color:#ffffff;font-family:Georgia,serif;font-size:22px;letter-spacing:2px">SECOND <span style="color:#e0a64e">BEGINNING</span></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:24px;color:#0c1c38">${esc(title)}</h1>
<p style="margin:0 0 22px;font-size:16px;line-height:1.6">${esc(intro)}</p>
<p style="margin:0 0 22px"><a href="${esc(link)}" style="display:inline-block;background:#a45a16;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 26px;border-radius:999px">${esc(button)}</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#535c6e">If the button doesn’t work, copy this link into your browser:</p>
<p style="margin:0 0 22px;font-size:13px;word-break:break-all"><a href="${esc(link)}" style="color:#a45a16">${esc(link)}</a></p>
<p style="margin:0;font-size:14px;line-height:1.6;color:#535c6e">${esc(outro)}</p>
</td></tr></table>
<p style="font-size:12px;color:#8a8f9c;margin:16px 0 0">Second Beginning Welfare Foundation · Nagpur</p>
</td></tr></table></body></html>`;
  const text = `${title}\n\n${intro}\n\n${button}: ${link}\n\n${outro}\n\nSecond Beginning Welfare Foundation, Nagpur`;
  return { html, text };
}
