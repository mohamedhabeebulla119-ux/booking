import { NextRequest } from "next/server";
import { loginSchema } from "@/validations/auth.schema";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = loginSchema.parse(body);

    // Business logic will be handled by AuthService in the auth step
    return sendSuccess(
      { message: "Authentication controller ready for service implementation", email: validatedData.email },
      "Login endpoint ready"
    );
  } catch (error: any) {
    return sendError(error.message || "Invalid request payload", 400);
  }
}
