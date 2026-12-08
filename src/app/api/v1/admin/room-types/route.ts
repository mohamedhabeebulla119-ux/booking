import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { getRoomTypeImages, setRoomTypeImage } from "@/data/room-type-images";

// GET /api/v1/admin/room-types
export async function GET() {
  try {
    const roomTypes = await db.roomType.findMany({
      include: {
        rooms: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const imageMap = getRoomTypeImages();
    const withImages = roomTypes.map((rt) => ({
      ...rt,
      imageUrl: imageMap[rt.id] || "",
    }));

    return NextResponse.json({
      success: true,
      data: withImages,
    });
  } catch (error: any) {
    console.error("Error fetching room types:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch room types from database" },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/room-types
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      slug,
      description,
      basePrice,
      maxAdults,
      maxChildren,
      sizeSqM,
      bedType,
      imageUrl,
    } = body;

    if (!name || !description || !basePrice) {
      return NextResponse.json(
        { success: false, error: "Name, description, and base price are required" },
        { status: 400 }
      );
    }

    // Auto-generate slug if not provided
    const cleanSlug =
      slug?.trim() ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");

    const newRoomType = await db.roomType.create({
      data: {
        name: name.trim(),
        slug: cleanSlug,
        description: description.trim(),
        basePrice: Number(basePrice),
        maxAdults: Number(maxAdults) || 2,
        maxChildren: Number(maxChildren) || 0,
        sizeSqM: sizeSqM ? Number(sizeSqM) : null,
        bedType: bedType?.trim() || null,
      },
    });

    if (imageUrl) {
      setRoomTypeImage(newRoomType.id, imageUrl.trim());
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          ...newRoomType,
          imageUrl: imageUrl?.trim() || "",
        },
        message: "Room type created successfully",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating room type:", error);
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "A room type with this name or slug already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create room type" },
      { status: 500 }
    );
  }
}

function toInt(value: unknown, fallback: number | null): number | null {
  if (value === null || value === undefined || value === "") return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : fallback;
}

// PUT /api/v1/admin/room-types — edit an existing room type
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, description, basePrice, maxAdults, maxChildren, sizeSqM, bedType, imageUrl } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Room type ID is required" }, { status: 400 });
    }
    if (!name?.trim() || !description?.trim()) {
      return NextResponse.json({ success: false, error: "Name and description are required" }, { status: 400 });
    }
    const price = Number(basePrice);
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ success: false, error: "Base price must be more than 0" }, { status: 400 });
    }
    const adults = toInt(maxAdults, 2)!;
    if (adults < 1) {
      return NextResponse.json({ success: false, error: "At least 1 adult must be allowed" }, { status: 400 });
    }

    // The slug (website address) is kept as-is so existing links keep working.
    const updated = await db.roomType.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description.trim(),
        basePrice: price,
        maxAdults: adults,
        maxChildren: toInt(maxChildren, 0)!,
        sizeSqM: toInt(sizeSqM, null),
        bedType: bedType?.trim() || null,
      },
      include: { rooms: true },
    });

    if (typeof imageUrl === "string") {
      setRoomTypeImage(updated.id, imageUrl.trim());
    }

    return NextResponse.json({
      success: true,
      data: { ...updated, imageUrl: (typeof imageUrl === "string" ? imageUrl.trim() : getRoomTypeImages()[updated.id]) || "" },
      message: "Room type updated successfully",
    });
  } catch (error: any) {
    console.error("Error updating room type:", error);
    if (error.code === "P2002") {
      return NextResponse.json({ success: false, error: "Another room type already uses this name." }, { status: 409 });
    }
    if (error.code === "P2025") {
      return NextResponse.json({ success: false, error: "Room type not found" }, { status: 404 });
    }
    return NextResponse.json({ success: false, error: "Failed to update room type" }, { status: 500 });
  }
}

// DELETE /api/v1/admin/room-types?id=...
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Room type ID is required" },
        { status: 400 }
      );
    }

    // Never delete guest bookings as a side effect of removing a room type
    const bookingCount = await db.booking.count({ where: { room: { roomTypeId: id } } });
    if (bookingCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `This room type has ${bookingCount} booking(s), so it cannot be deleted. Edit it instead, or set its rooms to "Out of Service".`,
        },
        { status: 409 }
      );
    }

    const rooms = await db.room.findMany({ where: { roomTypeId: id }, select: { id: true } });
    const roomIds = rooms.map((r) => r.id);

    await db.$transaction([
      db.roomAmenity.deleteMany({ where: { roomId: { in: roomIds } } }),
      db.roomImage.deleteMany({ where: { roomId: { in: roomIds } } }),
      db.room.deleteMany({ where: { id: { in: roomIds } } }),
      db.roomType.delete({ where: { id } }),
    ]);
    setRoomTypeImage(id, "");

    return NextResponse.json({
      success: true,
      message: "Room type and its rooms deleted successfully",
    });
  } catch (error: any) {
    console.error("Error deleting room type:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete room type" },
      { status: 500 }
    );
  }
}
