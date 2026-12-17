import { NextRequest } from "next/server";
import { sendSuccess, sendError } from "@/utils/api-response";
import { getCurrentUserSession } from "@/lib/auth/session";
import { cancelCustomerBooking, CustomerBookingError } from "@/features/bookings/server/customer-bookings";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentUserSession();
  if (!session) return sendError("Sign in required", 401);
  const isStaff = session?.role === "ADMIN" || session?.role === "STAFF";

  try {
    const body = await req.json().catch(() => ({}));
    const reason = typeof body?.reason === "string" ? body.reason : undefined;
    const booking = await cancelCustomerBooking(!isStaff ? session.userId : null, (await params).id, reason);
    return sendSuccess(booking, "Booking cancelled successfully");
  } catch (error: any) {
    if (error instanceof CustomerBookingError) return sendError(error.message, error.status);
    console.error("Cancel booking failed:", error);
    return sendError("Failed to cancel booking", 500);
  }
}
