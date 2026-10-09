import { NextRequest } from "next/server";
import { getCurrentUserSession } from "@/lib/auth/session";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return sendError("Not authenticated", 401);
    }
    return sendSuccess(session, "Current session retrieved");
  } catch (error: any) {
    return sendError(error.message, 500);
  }
}
