import { NextRequest } from "next/server";
import { registerSchema } from "@/validations/auth.schema";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = registerSchema.parse(body);

    return sendSuccess(
      { message: "Registration controller ready for service implementation", email: validatedData.email },
      "Register endpoint ready",
      201
    );
  } catch (error: any) {
    return sendError(error.message || "Invalid registration payload", 400);
  }
}
