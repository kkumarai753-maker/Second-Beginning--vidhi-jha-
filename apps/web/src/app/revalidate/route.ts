import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

const API_URL = process.env.API_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000");

/** Called by the admin panel after a save so the public pages refresh immediately. */
export async function POST(req: NextRequest) {
  const cookie = req.headers.get("cookie") ?? "";
  if (!API_URL || !cookie.includes("sb_admin=")) return NextResponse.json({ ok: false }, { status: 401 });
  const me = await fetch(`${API_URL}/api/admin/me`, { headers: { cookie }, cache: "no-store" }).catch(() => null);
  if (!me?.ok) return NextResponse.json({ ok: false }, { status: 401 });
  revalidateTag("site");
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
