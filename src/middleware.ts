import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authConfig } from "./config/auth.config";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(authConfig.cookieName)?.value;

  // Protect Admin routes: /admin and nested pages
  if (pathname.startsWith("/admin")) {
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Protect Customer routes: /dashboard, /bookings, /profile, etc.
  const customerProtectedPaths = ["/dashboard", "/bookings", "/profile", "/notifications"];
  if (customerProtectedPaths.some((path) => pathname.startsWith(path))) {
    if (!token) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/bookings/:path*",
    "/profile/:path*",
    "/notifications/:path*",
    "/api/v1/admin/:path*",
  ],
};
