import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/services/auth.service";
import { registerSchema } from "@/validations/auth.schema";
import { authConfig } from "@/config/auth.config";
import { sendError } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = registerSchema.parse(body);

    const result = await authService.register(validatedData);

    const res = NextResponse.json(
      {
        success: true,
        data: result,
        message: "Account created successfully",
      },
      { status: 201 }
    );

    res.cookies.set(authConfig.cookieName, result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return res;
  } catch (error: any) {
    return sendError(error.message || "Invalid registration payload", 400);
  }
}

