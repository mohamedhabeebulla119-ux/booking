import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authConfig } from "./config/auth.config";
import { verifyTokenEdge } from "./lib/auth/jwt-edge";

const STAFF_ROLES = ["ADMIN", "STAFF"];

const customerProtectedPaths = ["/dashboard", "/bookings", "/profile", "/notifications"];

function redirectToLogin(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", pathname + search);
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(authConfig.cookieName)?.value;
  const session = await verifyTokenEdge(token, authConfig.jwtSecret);

  // Admin API: must be a signed-in ADMIN or STAFF user
  if (pathname.startsWith("/api/v1/admin")) {
    if (!session) {
      return NextResponse.json({ success: false, error: "Not authenticated", statusCode: 401 }, { status: 401 });
    }
    if (!STAFF_ROLES.includes(session.role)) {
      return NextResponse.json({ success: false, error: "Forbidden", statusCode: 403 }, { status: 403 });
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
    "/profile/:path*",
    "/notifications/:path*",
    "/api/v1/admin/:path*",
  ],
};
