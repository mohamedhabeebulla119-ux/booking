import { NextRequest } from "next/server";
import { createBookingSchema, bookingFilterSchema } from "@/validations/booking.schema";
import { sendSuccess, sendError } from "@/utils/api-response";

export async function GET(req: NextRequest) {
  try {
    const searchParams = Object.fromEntries(req.nextUrl.searchParams);
    const filter = bookingFilterSchema.parse(searchParams);

    return sendSuccess([], "Bookings retrieved");
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validatedData = createBookingSchema.parse(body);

    // BookingService will execute reservation, calculate total and send notifications
    return sendSuccess(validatedData, "Booking created successfully", 201);
  } catch (error: any) {
    return sendError(error.message, 400);
  }
}
