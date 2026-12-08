import { NextResponse } from "next/server";
import { getHotelSettings } from "@/config/hotel-settings";

export const dynamic = "force-dynamic";

// GET /api/v1/settings/public — the guest-facing part of the admin Settings
// (no tax internals beyond the display mode).
export async function GET() {
  const s = getHotelSettings();
  return NextResponse.json({
    success: true,
    data: {
      hotelName: s.hotelName,
      address: s.address,
      contactPhone: s.contactPhone,
      contactEmail: s.contactEmail,
      checkInTime: s.checkInTime,
      checkOutTime: s.checkOutTime,
      cancellationPolicy: s.cancellationPolicy,
      cancellationHours: s.cancellationHours,
      minStayNights: s.minStayNights,
      maxStayNights: s.maxStayNights,
      taxPricingMode: s.taxPricingMode,
      facilities: s.facilities || [],
    },
  });
}
