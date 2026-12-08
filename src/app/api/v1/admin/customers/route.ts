import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { RoleType } from "@prisma/client";

// GET /api/v1/admin/customers
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search");

    const where: any = {};
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { firstName: { contains: q, mode: "insensitive" } },
        { lastName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
        { phoneNumber: { contains: q, mode: "insensitive" } },
        { country: { contains: q, mode: "insensitive" } },
      ];
    }

    const customers = await db.user.findMany({
      where,
      include: {
        role: true,
        bookings: {
          include: {
            room: {
              include: {
                roomType: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
        reviews: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: customers,
    });
  } catch (error: any) {
    console.error("Error fetching customers:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch customer directory" },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/customers
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, email, phoneNumber, country } = body;

    if (!firstName || !lastName || !email) {
      return NextResponse.json(
        { success: false, error: "First name, last name, and email are required" },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `A guest with email "${email}" already exists in the system.` },
        { status: 409 }
      );
    }

    // Ensure customer role exists
    let customerRole = await db.role.findFirst({
      where: { name: RoleType.CUSTOMER },
    });
    if (!customerRole) {
      customerRole = await db.role.create({
        data: {
          name: RoleType.CUSTOMER,
          description: "Default customer role",
        },
      });
    }

    const newCustomer = await db.user.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.toLowerCase().trim(),
        phoneNumber: phoneNumber?.trim() || null,
        country: country?.trim() || "International",
        roleId: customerRole.id,
        passwordHash: "crm_registered_guest_no_direct_login",
      },
      include: {
        role: true,
        bookings: true,
        reviews: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: newCustomer,
        message: `Guest profile for ${newCustomer.firstName} ${newCustomer.lastName} created successfully!`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating customer:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create guest profile" },
      { status: 500 }
    );
  }
}

// PUT /api/v1/admin/customers
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, firstName, lastName, email, phoneNumber, country } = body;

    if (!id || !firstName || !lastName || !email) {
      return NextResponse.json(
        { success: false, error: "ID, first name, last name, and email are required" },
        { status: 400 }
      );
    }

    // Check duplicate email
    const duplicate = await db.user.findFirst({
      where: {
        email: email.toLowerCase().trim(),
        NOT: { id },
      },
    });
    if (duplicate) {
      return NextResponse.json(
        { success: false, error: "Another user with this email address already exists." },
        { status: 409 }
      );
    }

    const updated = await db.user.update({
      where: { id },
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.toLowerCase().trim(),
        phoneNumber: phoneNumber?.trim() || null,
        country: country?.trim() || null,
      },
      include: {
        role: true,
        bookings: {
          include: {
            room: {
              include: {
                roomType: true,
              },
            },
          },
        },
        reviews: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Guest profile updated successfully.",
    });
  } catch (error: any) {
    console.error("Error updating customer:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update guest profile" },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/admin/customers?id=...
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Customer ID is required" },
        { status: 400 }
      );
    }

    // Check if customer has active reservations
    const activeBookings = await db.booking.count({
      where: {
        userId: id,
        status: { in: ["PENDING", "CONFIRMED", "CHECKED_IN"] },
      },
    });

    if (activeBookings > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete profile: Guest has ${activeBookings} active/in-house reservations. Cancel or complete them first.`,
        },
        { status: 400 }
      );
    }

    // Clean up dependent reviews and past bookings
    await db.review.deleteMany({ where: { userId: id } });
    await db.booking.deleteMany({ where: { userId: id } });
    await db.notification.deleteMany({ where: { userId: id } });

    await db.user.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Guest profile deleted successfully.",
    });
  } catch (error: any) {
    console.error("Error deleting customer:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete customer" },
      { status: 500 }
    );
  }
}
