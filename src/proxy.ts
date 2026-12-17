import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "./lib/db/client";
import { authConfig } from "./config/auth.config";
import { verifyTokenEdge } from "./lib/auth/jwt-edge";

const STAFF_ROLES = ["ADMIN", "STAFF"];

const customerProtectedPaths = ["/dashboard", "/bookings", "/booking", "/reviews", "/profile", "/notifications"];

function redirectToLogin(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", pathname + search);
  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(authConfig.cookieName)?.value;
  let session = await verifyTokenEdge(token, authConfig.jwtSecret);
  if (session && STAFF_ROLES.includes(session.role)) {
    const current = await db.user.findUnique({
      where: { id: session.userId },
      select: { email: true, role: { select: { name: true } } },
    });
    if (!current || current.email !== session.email || current.role.name !== session.role) session = null;
  }

  const roomWrite = pathname.startsWith("/api/v1/rooms") && !["GET", "HEAD"].includes(request.method);
  const privilegedApi = pathname.startsWith("/api/v1/admin") || pathname.startsWith("/api/v1/upload") || roomWrite;
  if (privilegedApi) {
    if (!session) {
      return NextResponse.json({ success: false, error: "Not authenticated", statusCode: 401 }, { status: 401 });
    }
    if (!STAFF_ROLES.includes(session.role)) {
      return NextResponse.json({ success: false, error: "Forbidden", statusCode: 403 }, { status: 403 });
    }
    if (session.role !== "ADMIN" && (request.method === "DELETE" || pathname.includes("/seed") || (pathname.includes("/settings") && request.method !== "GET"))) {
      return NextResponse.json({ success: false, error: "Administrator required" }, { status: 403 });
    }
    return NextResponse.next();
  }

  // Admin pages: same rule; customers are sent back to their own dashboard
  if (pathname.startsWith("/admin")) {
    if (!session) return redirectToLogin(request);
    if (!STAFF_ROLES.includes(session.role)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Customer private pages: any valid session
  if (customerProtectedPaths.some((path) => pathname.startsWith(path))) {
    if (!session) return redirectToLogin(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/bookings/:path*",
    "/booking/:path*",
    "/reviews/:path*",
    "/profile/:path*",
    "/notifications/:path*",
    "/api/v1/admin/:path*",
    "/api/v1/upload/:path*",
    "/api/v1/rooms/:path*",
  ],
};
