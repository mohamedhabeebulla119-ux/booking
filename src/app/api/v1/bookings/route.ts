import { NextRequest } from "next/server";
import { sendSuccess, sendError } from "@/utils/api-response";
import { getCurrentUserSession } from "@/lib/auth/session";
import { getCustomerBookings } from "@/features/bookings/server/customer-bookings";

// GET /api/v1/bookings — the signed-in guest's own bookings.
// (Staff use /api/v1/admin/bookings; new bookings go through /api/v1/customer/book.)
export async function GET(_req: NextRequest) {
  const session = await getCurrentUserSession();
  if (!session) return sendError("Not authenticated", 401);

  const bookings = await getCustomerBookings(session.userId);
  return sendSuccess(bookings, "Bookings retrieved");
}
