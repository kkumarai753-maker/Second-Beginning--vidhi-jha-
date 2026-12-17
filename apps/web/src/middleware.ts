import { NextResponse, type NextRequest } from "next/server";

// Pages anyone can open (sign in and password recovery)
const PUBLIC_ADMIN_PAGES = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

// The admin panel lives on its own subdomain (admin.secondbeginning.in).
// On that host, "/" serves "/admin", "/events" serves "/admin/events", and so on;
// links that already start with /admin keep working too.
const ADMIN_HOST = (process.env.ADMIN_HOST ?? "admin.secondbeginning.in").toLowerCase();
// Public hosts where /admin is sent over to the admin subdomain.
const PUBLIC_HOSTS = (process.env.PUBLIC_HOSTS ?? "secondbeginning.in,www.secondbeginning.in")
  .split(",")
  .map((h) => h.trim().toLowerCase());

function hostOf(req: NextRequest) {
  return (req.headers.get("host") ?? "").split(":")[0].toLowerCase();
}

// Light gate for the admin area; the API verifies the JWT on every request.
export function middleware(req: NextRequest) {
  const host = hostOf(req);
  const { pathname, search } = req.nextUrl;
  const onAdminHost = host === ADMIN_HOST;

  // Public website: /admin/* moves to the admin subdomain.
  if (!onAdminHost && PUBLIC_HOSTS.includes(host) && (pathname === "/admin" || pathname.startsWith("/admin/"))) {
    const rest = pathname.replace(/^\/admin/, "") || "/";
    return NextResponse.redirect(`https://${ADMIN_HOST}${rest}${search}`, 308);
  }

  const adminPath = onAdminHost && !pathname.startsWith("/admin") ? `/admin${pathname === "/" ? "" : pathname}` : pathname;
  if (!adminPath.startsWith("/admin")) return NextResponse.next();

  if (!PUBLIC_ADMIN_PAGES.includes(adminPath) && !req.cookies.get("sb_admin")) {
    const url = req.nextUrl.clone();
    url.pathname = onAdminHost ? "/login" : "/admin/login";
    url.search = "";
    url.searchParams.set("next", adminPath);
    return NextResponse.redirect(url);
  }

  if (adminPath !== pathname) {
    const url = req.nextUrl.clone();
    url.pathname = adminPath;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }
  return NextResponse.next();
}

// Skip Next internals, the API proxy and static files (anything with a file extension).
export const config = { matcher: ["/((?!_next/|api/|.*\\..*).*)"] };
