import { NextRequest } from "next/server";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function GET(req: NextRequest) {
  try {
    return sendSuccess([], "Notifications retrieved");
  } catch (error: any) {
    return sendError(error.message, 500);
  }
}
