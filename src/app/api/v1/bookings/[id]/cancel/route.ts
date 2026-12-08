import { NextRequest } from "next/server";
import { sendSuccess, sendError } from "@/utils/api-response";
import { getCurrentUserSession } from "@/lib/auth/session";
import { cancelCustomerBooking, CustomerBookingError } from "@/features/bookings/server/customer-bookings";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  // Signed-in guests cancel their own bookings; guests without a session use the
  // private link from their booking email (the booking's secret id).
  const session = await getCurrentUserSession();
  const isStaff = session?.role === "ADMIN" || session?.role === "STAFF";

  try {
    const body = await req.json().catch(() => ({}));
    const reason = typeof body?.reason === "string" ? body.reason : undefined;
    const booking = await cancelCustomerBooking(session && !isStaff ? session.userId : null, params.id, reason);
    return sendSuccess(booking, "Booking cancelled successfully");
  } catch (error: any) {
    if (error instanceof CustomerBookingError) return sendError(error.message, error.status);
    console.error("Cancel booking failed:", error);
    return sendError("Failed to cancel booking", 500);
  }
}
