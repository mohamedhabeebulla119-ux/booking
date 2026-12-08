import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";

// GET /api/v1/admin/amenities
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    const where: any = {};
    if (category && category !== "ALL") {
      where.category = category;
    }

    const amenities = await db.amenity.findMany({
      where,
      include: {
        _count: {
          select: { roomAmenities: true },
        },
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({
      success: true,
      data: amenities,
    });
  } catch (error: any) {
    console.error("Error fetching amenities:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch amenities from database" },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/amenities
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, icon, category } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Amenity name is required" },
        { status: 400 }
      );
    }

    // Check duplicate
    const existing = await db.amenity.findUnique({
      where: { name: name.trim() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `Amenity "${name.trim()}" already exists.` },
        { status: 409 }
      );
    }

    const amenity = await db.amenity.create({
      data: {
        name: name.trim(),
        icon: icon?.trim() || "Sparkles",
        category: category?.trim() || "General",
      },
      include: {
        _count: {
          select: { roomAmenities: true },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: amenity,
        message: `Amenity "${amenity.name}" created successfully!`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating amenity:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create amenity" },
      { status: 500 }
    );
  }
}

// PUT /api/v1/admin/amenities
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, name, icon, category } = body;

    if (!id || !name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Amenity ID and name are required" },
        { status: 400 }
      );
    }

    // Check duplicate
    const duplicate = await db.amenity.findFirst({
      where: {
        name: name.trim(),
        NOT: { id },
      },
    });
    if (duplicate) {
      return NextResponse.json(
        { success: false, error: `Another amenity named "${name.trim()}" already exists.` },
        { status: 409 }
      );
    }

    const updated = await db.amenity.update({
      where: { id },
      data: {
        name: name.trim(),
        icon: icon?.trim() || "Sparkles",
        category: category?.trim() || "General",
      },
      include: {
        _count: {
          select: { roomAmenities: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Amenity "${updated.name}" updated successfully.`,
    });
  } catch (error: any) {
    console.error("Error updating amenity:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update amenity" },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/admin/amenities?id=...
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Amenity ID is required" },
        { status: 400 }
      );
    }

    // Delete relation records
    await db.roomAmenity.deleteMany({
      where: { amenityId: id },
    });

    await db.amenity.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Amenity removed from catalog successfully",
    });
  } catch (error: any) {
    console.error("Error deleting amenity:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete amenity" },
      { status: 500 }
    );
  }
}
