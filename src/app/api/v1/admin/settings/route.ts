import { hotelPin } from "@/lib/hotel-pin";
import { NextRequest, NextResponse } from "next/server";
import { getHotelSettings, saveHotelSettings } from "@/config/hotel-settings";

// GET /api/v1/admin/settings
export async function GET() {
  try {
    const settings = getHotelSettings();
    return NextResponse.json({
      success: true,
      data: settings,
    });
  } catch (error: any) {
    console.error("Error fetching hotel settings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load hotel settings" },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/settings
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.mapPin !== undefined && body.mapPin !== "") {
      const pin = hotelPin(body.mapPin);
      if (!pin) return NextResponse.json({ success: false, error: "Enter the hotel latitude and longitude separated by a comma." }, { status: 400 });
      body.mapPin = pin;
    }
    if (Array.isArray(body.facilities)) {
      body.facilities = body.facilities.map((x: unknown) => String(x).trim()).filter(Boolean).slice(0, 30);
    }
    const min = Number(body.minStayNights ?? 1);
    const max = Number(body.maxStayNights ?? 30);
    if (!(min >= 1) || !(max >= min)) {
      return NextResponse.json(
        { success: false, error: "Maximum stay must be at least the minimum stay." },
        { status: 400 }
      );
    }

    const updated = saveHotelSettings(body);

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Hotel settings and tax configurations saved successfully!",
    });
  } catch (error: any) {
    console.error("Error updating hotel settings:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to save settings" },
      { status: 500 }
    );
  }
}

// PUT /api/v1/admin/settings
export async function PUT(req: NextRequest) {
  return POST(req);
}
