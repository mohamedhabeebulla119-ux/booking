import { NextRequest } from "next/server";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    return sendSuccess({ id: params.id }, "Booking details retrieved");
  } catch (error: any) {
    return sendError(error.message, 404);
  }
}
