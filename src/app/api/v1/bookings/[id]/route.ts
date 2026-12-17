import { NextRequest } from "next/server";
import { sendSuccess, sendError } from "@/utils/api-response";
import { getCurrentUserSession } from "@/lib/auth/session";
import { getCustomerBooking } from "@/features/bookings/server/customer-bookings";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentUserSession();
  if (!session) return sendError("Not authenticated", 401);

  const booking = await getCustomerBooking(session.userId, (await params).id);
  if (!booking) return sendError("Booking not found", 404);
  return sendSuccess(booking, "Booking details retrieved");
}
