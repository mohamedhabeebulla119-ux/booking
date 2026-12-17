import { getPublicRoomTypes, parseStayDate } from "@/features/rooms/server/public-rooms";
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

    const start = parseStayDate(checkIn);
    const end = parseStayDate(checkOut);
    const count = Number(guests);
    if (!start || !end || end <= start || !Number.isSafeInteger(count) || count < 1) {
      return sendError("Invalid stay dates or guest count", 400);
    }
    const slug = searchParams.get("room");
    const listings = await getPublicRoomTypes(checkIn, checkOut);
    const available = listings.some(r => (!slug || r.slug === slug) && r.remainingCount > 0 && r.maxAdults >= count);
    return sendSuccess({ available, checkIn, checkOut, guests: count }, "Availability checked");
  } catch {
    return sendError("Could not check availability", 503);
  }
}
