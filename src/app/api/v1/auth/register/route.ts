import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/services/auth.service";
import { registerSchema } from "@/validations/auth.schema";
import { sendError } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = registerSchema.parse(body);

    await authService.register(validatedData);
    return NextResponse.json({ success: true, confirmationRequired: true }, { status: 202 });
  } catch (error: any) {
    return sendError(error.message || "Invalid registration payload", 400);
  }
}

