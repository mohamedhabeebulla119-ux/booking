import { refreshExpiredHolds } from "@/lib/payments/settle";
import { getCurrentUserSession } from "@/lib/auth/session";
import { configuration } from "@/lib/payments/payments-lk";
import { getPublicRoomTypeBySlug, parseStayDate } from "@/features/rooms/server/public-rooms";
import { computeBookingPrice } from "@/utils/pricing";

export async function GET(req: Request) {
  if (!await getCurrentUserSession()) return Response.json({}, { status: 401 });
  const q = new URL(req.url).searchParams;
  const start = q.get("checkIn") || "", end = q.get("checkOut") || "";
  const a = parseStayDate(start), b = parseStayDate(end);
  if (!a || !b || b <= a) return Response.json({ error: "Check your dates." }, { status: 400 });
  if (configuration()) await refreshExpiredHolds();
  const listing = await getPublicRoomTypeBySlug(q.get("room") || "", start, end);
  if (!listing?.remainingCount) return Response.json({ error: "No rooms available for these dates." }, { status: 409 });
  const price = computeBookingPrice(listing.basePrice, (b.getTime() - a.getTime()) / 86400000);
  return Response.json({ ...price, mode: configuration()?.mode || "disabled" }, { headers: { "Cache-Control": "no-store" } });
}
