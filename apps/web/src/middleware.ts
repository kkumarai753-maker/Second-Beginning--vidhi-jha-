import { NextResponse, type NextRequest } from "next/server";

// Pages anyone can open (sign in and password recovery)
const PUBLIC_ADMIN_PAGES = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];

// Light gate for the admin area; the API verifies the JWT on every request.
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/admin") && !PUBLIC_ADMIN_PAGES.includes(pathname) && !req.cookies.get("sb_admin")) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
