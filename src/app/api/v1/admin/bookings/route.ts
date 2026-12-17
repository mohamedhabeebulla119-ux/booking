import { publicUserFields } from "@/lib/auth/public-user";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { BookingStatus, PaymentStatus, RoleType, RoomStatus } from "@prisma/client";
import { computeBookingPrice } from "@/utils/pricing";
import { ACTIVE_BOOKING_STATUSES, parseStayDate } from "@/features/rooms/server/public-rooms";
import { sendBookingInvoiceEmail, sendBookingStatusEmail } from "@/lib/email/booking-emails";

/** Allowed booking status transitions for front-desk staff. */
const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN, BookingStatus.CANCELLED],
  CONFIRMED: [BookingStatus.CHECKED_IN, BookingStatus.CANCELLED],
  CHECKED_IN: [BookingStatus.CHECKED_OUT],
  CHECKED_OUT: [],
  CANCELLED: [],
};

// GET /api/v1/admin/bookings
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status as BookingStatus;
    }

    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { bookingNumber: { contains: q, mode: "insensitive" } },
        { user: { firstName: { contains: q, mode: "insensitive" } } },
        { user: { lastName: { contains: q, mode: "insensitive" } } },
        { user: { email: { contains: q, mode: "insensitive" } } },
        { room: { roomNumber: { contains: q, mode: "insensitive" } } },
      ];
    }

    const bookings = await db.booking.findMany({
      where,
      include: {
        user: { select: publicUserFields },
        room: {
          include: {
            roomType: true,
            images: { take: 1 },
          },
        },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: bookings,
    });
  } catch (error: any) {
    console.error("Error fetching admin bookings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch reservations" },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/bookings (Create Walk-in Reservation from Front Desk)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      firstName,
      lastName,
      email,
      phone,
      roomId,
      checkInDate,
      checkOutDate,
      adults,
      children,
      paymentMethod, // 'cash', 'card_present', 'bank_transfer', 'unpaid'
      specialRequests,
    } = body;

    if (!firstName || !lastName || !email || !roomId || !checkInDate || !checkOutDate) {
      return NextResponse.json(
        { success: false, error: "Guest name, email, room, and stay dates are required" },
        { status: 400 }
      );
    }

    // 1. Verify physical room
    const room = await db.room.findUnique({
      where: { id: roomId },
      include: { roomType: true },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Selected room does not exist" },
        { status: 404 }
      );
    }

    if (room.status !== RoomStatus.AVAILABLE) {
      return NextResponse.json(
        { success: false, error: `Room ${room.roomNumber} is ${room.status.toLowerCase().replace(/_/g, " ")} and cannot be booked.` },
        { status: 409 }
      );
    }

    // 2. Validate dates, availability, capacity & calculate pricing
    const start = parseStayDate(String(checkInDate).slice(0, 10));
    const end = parseStayDate(String(checkOutDate).slice(0, 10));
    if (!start || !end || end <= start) {
      return NextResponse.json(
        { success: false, error: "Check-out must be after check-in." },
        { status: 400 }
      );
    }
    const nights = Math.round((end.getTime() - start.getTime()) / 86_400_000);

    if ((Number(adults) || 1) > room.roomType.maxAdults || (Number(children) || 0) > room.roomType.maxChildren) {
      return NextResponse.json(
        { success: false, error: `${room.roomType.name} allows up to ${room.roomType.maxAdults} adults and ${room.roomType.maxChildren} children.` },
        { status: 400 }
      );
    }

    const clash = await db.booking.findFirst({
      where: {
        roomId: room.id,
        status: { in: ACTIVE_BOOKING_STATUSES },
        checkInDate: { lt: end },
        checkOutDate: { gt: start },
      },
      select: { bookingNumber: true },
    });
    if (clash) {
      return NextResponse.json(
        { success: false, error: `Room ${room.roomNumber} is already booked for these dates (${clash.bookingNumber}).` },
        { status: 409 }
      );
    }

    const nightlyRate = Number(room.customPrice || room.roomType.basePrice);
    const priceBreakdown = computeBookingPrice(nightlyRate, nights);

    // 3. Find or Create User (Customer)
    let user = await db.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      // Find or create customer role
      let customerRole = await db.role.findFirst({
        where: { name: RoleType.CUSTOMER },
      });
      if (!customerRole) {
        customerRole = await db.role.create({
          data: {
            name: RoleType.CUSTOMER,
            description: "Default hotel customer guest role",
          },
        });
      }

      user = await db.user.create({
        data: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.toLowerCase().trim(),
          phoneNumber: phone?.trim() || null,
          roleId: customerRole.id,
          passwordHash: "walk_in_guest_no_direct_login",
        },
      });
    }

    // 4. Generate unique Booking Reference (e.g. HB-BK-2026-XXXX)
    const bookingNumber = `HB-BK-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;

    // 5. Create Booking Record
    const isPaid = paymentMethod && paymentMethod !== "unpaid";
    const initialStatus = BookingStatus.CONFIRMED;

    const booking = await db.booking.create({
      data: {
        bookingNumber,
        userId: user.id,
        roomId: room.id,
        checkInDate: start,
        checkOutDate: end,
        adults: Number(adults) || 1,
        children: Number(children) || 0,
        totalNights: nights,
        currency: priceBreakdown.currency || "USD",
        subTotal: priceBreakdown.subTotal,
        taxAmount: priceBreakdown.taxAmount,
        serviceCharge: priceBreakdown.serviceCharge,
        totalAmount: priceBreakdown.totalAmount,
        status: initialStatus,
        specialRequests: specialRequests?.trim() || "Front Desk Walk-In Reservation",
        payments: isPaid
          ? {
              create: [
                {
                  transactionId: `TXN-DESK-${Date.now()}`,
                  gateway: paymentMethod,
                  amount: priceBreakdown.totalAmount,
                  currency: priceBreakdown.currency || "USD",
                  status: PaymentStatus.COMPLETED,
                  paymentMethod: paymentMethod.toUpperCase(),
                  paidAt: new Date(),
                },
              ],
            }
          : undefined,
      },
      include: {
        user: { select: publicUserFields },
        room: {
          include: {
            roomType: true,
          },
        },
        payments: true,
      },
    });

    await sendBookingInvoiceEmail(booking.id);

    return NextResponse.json(
      {
        success: true,
        data: booking,
        message: `Reservation ${booking.bookingNumber} created successfully!`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating walk-in booking:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create reservation" },
      { status: 500 }
    );
  }
}

// PATCH /api/v1/admin/bookings (Check-in, Check-out, Cancel status switcher)
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, status, reason } = body;

    if (!bookingId || !status) {
      return NextResponse.json(
        { success: false, error: "Booking ID and status are required" },
        { status: 400 }
      );
    }

    const current = await db.booking.findUnique({ where: { id: bookingId }, select: { status: true,
      payments: { where: { gateway: "payments.lk" }, select: { status: true } } } });
    if (current?.payments.some(p => p.status !== "COMPLETED")) {
      return NextResponse.json({ error: "Only Payments.lk can confirm or release an unpaid online booking." }, { status: 409 });
    }
    if (!current) {
      return NextResponse.json({ success: false, error: "Booking not found" }, { status: 404 });
    }
    if (!Object.values(BookingStatus).includes(status)) {
      return NextResponse.json({ success: false, error: "Invalid status" }, { status: 400 });
    }
    if (current.status !== status && !ALLOWED_TRANSITIONS[current.status].includes(status)) {
      return NextResponse.json(
        { success: false, error: `Cannot change a ${current.status.replace("_", " ").toLowerCase()} booking to ${String(status).replace("_", " ").toLowerCase()}.` },
        { status: 409 }
      );
    }

    const updated = await db.booking.update({
      where: { id: bookingId },
      data: {
        status: status as BookingStatus,
        cancelledAt: status === BookingStatus.CANCELLED ? new Date() : undefined,
        cancellationReason: status === BookingStatus.CANCELLED ? reason || "Staff Cancelled" : undefined,
      },
      include: {
        user: { select: publicUserFields },
        room: {
          include: { roomType: true },
        },
        payments: true,
      },
    });

    // Optionally update physical room housekeeping status
    if (status === BookingStatus.CHECKED_OUT && updated.roomId) {
      await db.room.update({
        where: { id: updated.roomId },
        data: { status: RoomStatus.MAINTENANCE }, // Room needs cleaning/housekeeping
      });
    } else if (status === BookingStatus.CHECKED_IN && updated.roomId) {
      await db.room.update({
        where: { id: updated.roomId },
        data: { status: RoomStatus.AVAILABLE },
      });
    }

    if (current.status !== status && (status === BookingStatus.CONFIRMED || status === BookingStatus.CANCELLED)) {
      await sendBookingStatusEmail(updated.id);
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Reservation status updated to ${status}.`,
    });
  } catch (error: any) {
    console.error("Error updating booking status:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update reservation" },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/admin/bookings?id=...
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Booking ID is required" },
        { status: 400 }
      );
    }

    if (await db.payment.findFirst({ where: { bookingId: id, gateway: "payments.lk" } })) return NextResponse.json({ error: "Online booking records must be retained." }, { status: 409 });
    await db.payment.deleteMany({ where: { bookingId: id } });
    await db.review.deleteMany({ where: { bookingId: id } });
    await db.booking.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Reservation record deleted successfully.",
    });
  } catch (error: any) {
    console.error("Error deleting booking:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete reservation" },
      { status: 500 }
    );
  }
}
