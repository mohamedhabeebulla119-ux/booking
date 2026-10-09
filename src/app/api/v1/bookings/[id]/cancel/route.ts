import { NextRequest } from "next/server";
import { cancelBookingSchema } from "@/validations/booking.schema";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const validatedData = cancelBookingSchema.parse(body);

    return sendSuccess(
      { id: params.id, reason: validatedData.reason, status: "CANCELLED" },
      "Booking cancelled successfully"
    );
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}
