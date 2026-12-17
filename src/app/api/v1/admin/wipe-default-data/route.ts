import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";

// POST /api/v1/admin/wipe-default-data
// Completely removes all dummy room types, physical rooms, and associated booking records
export async function POST() {
  if (process.env.NODE_ENV !== "development" || process.env.ALLOW_DEMO_RESET !== "true") {
    return NextResponse.json({ error: "Demo reset disabled" }, { status: 403 });
  }
  try {
    // 1. Delete dependent financial and booking records
    await db.payment.deleteMany({});
    await db.review.deleteMany({});
    await db.booking.deleteMany({});

    // 2. Delete room attachments
    await db.roomAmenity.deleteMany({});
    await db.roomImage.deleteMany({});

    // 3. Delete physical rooms
    const deletedRooms = await db.room.deleteMany({});

    // 4. Delete room types
    const deletedRoomTypes = await db.roomType.deleteMany({});

    return NextResponse.json({
      success: true,
      message: "All default room types and physical rooms deleted successfully.",
      deleted: {
        roomsCount: deletedRooms.count,
        roomTypesCount: deletedRoomTypes.count,
      },
    });
  } catch (error: any) {
    console.error("Error wiping default room data:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to wipe default data from database",
      },
      { status: 500 }
    );
  }
}
