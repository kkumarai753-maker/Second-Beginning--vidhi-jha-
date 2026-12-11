import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export const ah =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) =>
    fn(req, res, next).catch(next);

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: "Please check the form", issues: err.flatten().fieldErrors });
  }
  // Errors thrown on purpose with a 4xx status carry a message meant for the user
  const status = (err as { status?: number })?.status;
  if (status && status >= 400 && status < 500) return res.status(status).json({ error: (err as Error).message });
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please try again." });
}

export function refCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `SB-${s}`;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

export const SETTING_KEYS = [
  "whatsappNumber",
  "phone",
  "email",
  "address",
  "membershipFee",
  "instagram",
  "facebook",
  "youtube",
  "cin",
  "darpan",
  "directorMessage",
  "mapEmbedUrl",
  "whatsappCommunity",
] as const;
/** JSON documents edited in the admin "Website editor" (stored in the Setting table). */
export const CONFIG_KEYS = ["content", "theme", "layout"] as const;

export function parseJson(v: string | undefined): unknown {
  if (!v) return null;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
}

export type SettingKey = (typeof SETTING_KEYS)[number];
