import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/services/auth.service";
import { authConfig } from "@/config/auth.config";
import { sendError } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, code } = body;

    if (!email || !code) {
      return sendError("Email and 6-digit code are required", 400);
    }

    const result = await authService.verifyGmailOtp(email, code);

    const res = NextResponse.json({
      success: true,
      data: { user: result.user },
      message: "Gmail address verified and signed in successfully",
    });

    res.cookies.set(authConfig.cookieName, result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return res;
  } catch (error: any) {
    return sendError(error.message || "Verification failed", 400);
  }
}
