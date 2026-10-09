import { NextRequest } from "next/server";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const checkIn = searchParams.get("checkIn");
    const checkOut = searchParams.get("checkOut");
    const guests = searchParams.get("guests") || "1";

    if (!checkIn || !checkOut) {
      return sendError("checkIn and checkOut dates are required", 400);
    }

    // AvailabilityService integration point
    return sendSuccess(
      { available: true, checkIn, checkOut, guests: parseInt(guests) },
      "Availability checked"
    );
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}
