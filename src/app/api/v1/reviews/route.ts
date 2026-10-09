import { NextRequest } from "next/server";
import { createReviewSchema } from "@/validations/review.schema";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function GET(req: NextRequest) {
  try {
    const roomId = req.nextUrl.searchParams.get("roomId");
    return sendSuccess([], "Reviews retrieved");
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = createReviewSchema.parse(body);

    return sendSuccess(validatedData, "Review submitted for moderation", 201);
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}
