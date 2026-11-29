import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../env";

export const ADMIN_COOKIE = "sb_admin";

export type AdminClaims = { sub: string; email: string; name: string };

export function signAdmin(claims: AdminClaims) {
  return jwt.sign(claims, env.JWT_SECRET, { expiresIn: "7d" });
}

function readCookie(req: Request, name: string): string | undefined {
  const raw = req.headers.cookie;
  if (!raw) return;
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : readCookie(req, ADMIN_COOKIE);
  if (!token) return res.status(401).json({ error: "Not signed in" });
  try {
    (req as Request & { admin: AdminClaims }).admin = jwt.verify(token, env.JWT_SECRET) as AdminClaims;
    next();
  } catch {
    res.status(401).json({ error: "Session expired, please sign in again" });
  }
}
