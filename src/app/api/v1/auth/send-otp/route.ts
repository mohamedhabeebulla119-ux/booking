import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/services/auth.service";
import { sendError } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return sendError("Please enter a valid email address", 400);
    }

    const result = await authService.sendGmailOtp(email.trim());

    // The code is only ever delivered by email — never in this response.
    return NextResponse.json({
      success: true,
      data: { email: email.trim(), expiresIn: 600 },
      message: result.message,
    });
  } catch (error: any) {
    const message = error.message || "Failed to send sign-in code";
    return sendError(message, message.startsWith("Please wait") ? 429 : 400);
  }
}
