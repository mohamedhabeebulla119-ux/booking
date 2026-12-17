import { roomPhotos, MAX_ROOM_PHOTOS } from "@/lib/room-photos";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { RoomStatus } from "@prisma/client";

function parseAmenityIds(value: unknown): string[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((v): v is string => typeof v === "string" && v.length > 0)));
}

function parseSize(value: unknown): number | null {
  const n = Number(value);
  return value === null || value === undefined || value === "" || !Number.isFinite(n) || n <= 0 ? null : Math.round(n);
}

function parsePrice(value: unknown): number | null {
  const n = Number(value);
  return value === null || value === undefined || value === "" || !Number.isFinite(n) || n <= 0 ? null : n;
}

const roomInclude = {
  roomType: true,
  images: { orderBy: { displayOrder: "asc" as const } },
  roomAmenities: { include: { amenity: true } },
};

// GET /api/v1/admin/rooms
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const floor = searchParams.get("floor");
    const status = searchParams.get("status");
    const roomTypeId = searchParams.get("roomTypeId");

    const where: any = {};
    if (floor && floor !== "ALL") {
      where.floor = Number(floor);
    }
    if (status && status !== "ALL") {
      where.status = status as RoomStatus;
    }
    if (roomTypeId && roomTypeId !== "ALL") {
      where.roomTypeId = roomTypeId;
    }

    const rooms = await db.room.findMany({
      where,
      include: roomInclude,
      orderBy: [{ floor: "asc" }, { roomNumber: "asc" }],
    });

    const [roomTypes, amenities] = await Promise.all([
      db.roomType.findMany({ orderBy: { name: "asc" } }),
      db.amenity.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        rooms,
        roomTypes,
        amenities,
      },
    });
  } catch (error: any) {
    console.error("Error fetching rooms:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch room inventory" },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/rooms
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const photos = roomPhotos(body.imageUrls ?? (body.imageUrl ? [body.imageUrl] : []));
    if (!photos) return NextResponse.json({ success: false, error: "Choose up to " + MAX_ROOM_PHOTOS + " uploaded room images." }, { status: 400 });
    const { roomNumber, roomTypeId, floor, status, customPrice, imageUrl, sizeSqM } = body;
    const amenityIds = parseAmenityIds(body.amenityIds) ?? [];

    if (!roomNumber || !roomTypeId) {
      return NextResponse.json(
        { success: false, error: "Room number and room type are required" },
        { status: 400 }
      );
    }

    // Check if room number already exists
    const existing = await db.room.findUnique({
      where: { roomNumber: String(roomNumber).trim() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Room #${roomNumber} already exists in inventory.` },
        { status: 409 }
      );
    }

    // Verify roomType exists
    const rt = await db.roomType.findUnique({
      where: { id: roomTypeId },
    });
    if (!rt) {
      return NextResponse.json(
        { success: false, error: "Selected room type does not exist." },
        { status: 404 }
      );
    }

    const room = await db.room.create({
      data: {
        roomNumber: String(roomNumber).trim(),
        roomTypeId,
        floor: Number(floor) || 1,
        status: (status as RoomStatus) || RoomStatus.AVAILABLE,
        customPrice: parsePrice(customPrice),
        sizeSqM: parseSize(sizeSqM),
        roomAmenities: amenityIds.length
          ? { create: amenityIds.map((amenityId) => ({ amenityId })) }
          : undefined,
        images: { create: photos },
      },
      include: roomInclude,
    });

    return NextResponse.json(
      {
        success: true,
        data: room,
        message: `Physical Room #${roomNumber} registered successfully!`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating physical room:", error);
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "A room with this room number already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create physical room" },
      { status: 500 }
    );
  }
}

// PUT /api/v1/admin/rooms
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const photos = roomPhotos(body.imageUrls ?? (body.imageUrl ? [body.imageUrl] : []));
    if (!photos) return NextResponse.json({ success: false, error: "Choose up to " + MAX_ROOM_PHOTOS + " uploaded room images." }, { status: 400 });
    const { id, roomNumber, roomTypeId, floor, status, customPrice, imageUrl, sizeSqM } = body;
    const amenityIds = parseAmenityIds(body.amenityIds);

    if (!id || !roomNumber || !roomTypeId) {
      return NextResponse.json(
        { success: false, error: "Room ID, number, and room type are required" },
        { status: 400 }
      );
    }

    // Check duplicate room number
    const duplicate = await db.room.findFirst({
      where: {
        roomNumber: String(roomNumber).trim(),
        NOT: { id },
      },
    });
    if (duplicate) {
      return NextResponse.json(
        { success: false, error: `Another room with number #${roomNumber} already exists.` },
        { status: 409 }
      );
    }

    await db.room.update({
      where: { id },
      data: {
        roomNumber: String(roomNumber).trim(),
        roomTypeId,
        floor: Number(floor) || 1,
        status: (status as RoomStatus) || RoomStatus.AVAILABLE,
        customPrice: parsePrice(customPrice),
        sizeSqM: parseSize(sizeSqM),
        images: body.imageUrls !== undefined ? { deleteMany: {}, create: photos } : undefined,
        // Replace the room's specifications when the form sends them
        roomAmenities:
          amenityIds !== undefined
            ? { deleteMany: {}, create: amenityIds.map((amenityId) => ({ amenityId })) }
            : undefined,
      },
    });

    if (body.imageUrls === undefined && imageUrl) {
      // Upsert featured image
      const existingImg = await db.roomImage.findFirst({
        where: { roomId: id, isFeatured: true },
      });
      if (existingImg) {
        await db.roomImage.update({
          where: { id: existingImg.id },
          data: { imageUrl: imageUrl.trim() },
        });
      } else {
        await db.roomImage.create({
          data: {
            roomId: id,
            imageUrl: imageUrl.trim(),
            altText: `Room ${roomNumber}`,
            isFeatured: true,
            displayOrder: 1,
          },
        });
      }
    }

    const updated = await db.room.findUnique({ where: { id }, include: roomInclude });

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Room #${roomNumber} updated successfully.`,
    });
  } catch (error: any) {
    console.error("Error updating room:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update room" },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/admin/rooms?id=...
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Room ID is required" },
        { status: 400 }
      );
    }

    // Never delete guest bookings as a side effect of removing a room
    const bookingCount = await db.booking.count({ where: { roomId: id } });
    if (bookingCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `This room has ${bookingCount} booking(s), so it cannot be deleted. Set it to "Out of Service" instead.`,
        },
        { status: 409 }
      );
    }

    await db.$transaction([
      db.roomAmenity.deleteMany({ where: { roomId: id } }),
      db.roomImage.deleteMany({ where: { roomId: id } }),
      db.room.delete({ where: { id } }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Room deleted from inventory successfully",
    });
  } catch (error: any) {
    console.error("Error deleting room:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete room" },
      { status: 500 }
    );
  }
}
