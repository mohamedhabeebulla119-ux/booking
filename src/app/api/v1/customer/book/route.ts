import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { RoleType, BookingStatus, PaymentStatus, RoomStatus } from "@prisma/client";
import { computeBookingPrice } from "@/utils/pricing";
import { getCurrentUserSession } from "@/lib/auth/session";
import { getHotelSettings } from "@/config/hotel-settings";
import { checkout, configuration, gateway, hostedUrl, matches } from "@/lib/payments/payments-lk";
import { releaseHold, refreshExpiredHolds } from "@/lib/payments/settle";
import { ACTIVE_BOOKING_STATUSES, parseStayDate, resolveListingRooms } from "@/features/rooms/server/public-rooms";

class BookingError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      firstName,
      lastName,
      email,
      phone,
      country,
      room, // slug or id
      roomName,
      checkIn,
      checkOut,
      adults = 2,
      children = 0,
      arrivalTime,
      specialRequests,
      paymentMethod, draft, expectedCents, expectedCurrency,
    } = body;

    if (!firstName || !lastName || !email || !checkIn || !checkOut) {
      return NextResponse.json(
        { success: false, error: "Guest name, email, and stay dates are required." },
        { status: 400 }
      );
    }

    const checkInDate = parseStayDate(checkIn);
    const checkOutDate = parseStayDate(checkOut);
    if (!checkInDate || !checkOutDate) {
      return NextResponse.json({ success: false, error: "Invalid stay dates." }, { status: 400 });
    }
    const todayUtc = new Date(new Date().toISOString().split("T")[0] + "T00:00:00.000Z");
    if (checkInDate < todayUtc) {
      return NextResponse.json({ success: false, error: "Check-in date cannot be in the past." }, { status: 400 });
    }
    if (checkOutDate <= checkInDate) {
      return NextResponse.json({ success: false, error: "Check-out must be after check-in." }, { status: 400 });
    }
    // Always derive nights from the dates (never trust the client value)
    const totalNights = Math.round((checkOutDate.getTime() - checkInDate.getTime()) / 86_400_000);
    const settings = getHotelSettings();
    if (totalNights < settings.minStayNights || totalNights > settings.maxStayNights) {
      return NextResponse.json(
        { success: false, error: `Stays must be between ${settings.minStayNights} and ${settings.maxStayNights} nights.` },
        { status: 400 }
      );
    }
    const adultCount = Math.max(1, Number(adults) || 1);
    const childCount = Math.max(0, Number(children) || 0);

    // 1. The guest must have confirmed their email (checkout code → session).
    //    This guarantees the invoice and booking go to an email the guest owns.
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Please confirm your email address before booking." },
        { status: 401 }
      );
    }
    if (session.role === "ADMIN" || session.role === "STAFF") {
      return NextResponse.json(
        { success: false, error: "Staff accounts cannot book on the website. Use Walk-in booking in the admin panel." },
        { status: 403 }
      );
    }
    const config = configuration();
    if (!config) throw new BookingError("Online checkout is not configured yet. No payment was taken.", 503);
    if (paymentMethod !== gateway || typeof draft !== "string" || !/^[a-f0-9-]{36}$/i.test(draft) ||
        !Number.isSafeInteger(expectedCents) || expectedCents <= 0 || session.email.toLowerCase() !== String(email).trim().toLowerCase()) {
      throw new BookingError("Please review your guest details and payment.");
    }
    const transactionId = "plk-" + session.userId + "-" + draft;
    const previous = await db.payment.findUnique({ where: { transactionId } });
    if (previous) {
      return NextResponse.json({ success: true, data: { id: previous.bookingId } });
    }
    await refreshExpiredHolds();
    const existing = await db.user.findUnique({ where: { id: session.userId } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Please confirm your email address again." }, { status: 401 });
    }
    // Keep the guest's details up to date from the checkout form (their own account)
    const user = await db.user.update({
      where: { id: existing.id },
      data: {
        firstName: String(firstName).trim().slice(0, 80) || existing.firstName,
        lastName: String(lastName).trim().slice(0, 80) || existing.lastName,
        phoneNumber: phone ? String(phone).trim().slice(0, 40) : existing.phoneNumber,
        country: country ? String(country).trim().slice(0, 80) : existing.country,
      },
    });

    if (!room) {
      return NextResponse.json({ success: false, error: "Please choose a room." }, { status: 400 });
    }
    const paymentMethodDisplay = config.mode === "test" ? "Payments.lk sandbox (test only)" : "Payments.lk online";
    const requestsText = [
      arrivalTime ? `Estimated Arrival: ${arrivalTime}` : null,
      specialRequests ? `Special Requests: ${specialRequests}` : null,
      `Payment Method: ${paymentMethodDisplay}`,
    ]
      .filter(Boolean)
      .join(" | ");

    const guestUserId = user.id;
    const listing = await resolveListingRooms(String(room).toLowerCase());

    // 3. Pick a free physical room and create the booking atomically.
    //    Serializable isolation prevents two guests grabbing the same room.
    const newBooking = await db.$transaction(
      async (tx) => {
        const roomType = listing ? await tx.roomType.findUnique({ where: { id: listing.roomTypeId } }) : null;
        if (!roomType) throw new BookingError("The selected room type no longer exists.", 404);
        if (adultCount > roomType.maxAdults || childCount > roomType.maxChildren) {
          throw new BookingError(
            `${roomType.name} allows up to ${roomType.maxAdults} adults and ${roomType.maxChildren} children.`
          );
        }

        const freeRooms = await tx.room.findMany({
          where: {
            id: { in: listing!.roomIds },
            roomTypeId: roomType.id,
            status: RoomStatus.AVAILABLE,
            bookings: {
              none: {
                status: { in: ACTIVE_BOOKING_STATUSES },
                checkInDate: { lt: checkOutDate },
                checkOutDate: { gt: checkInDate },
              },
            },
          },
          include: { roomType: true },
          orderBy: { roomNumber: "asc" },
        });
        if (freeRooms.length === 0) {
          throw new BookingError(`Sorry, ${roomType.name} is fully booked for these dates.`, 409);
        }

        // Cheapest free room of that type
        const targetRoom = freeRooms.reduce((best, r) =>
          Number(r.customPrice ?? roomType.basePrice) < Number(best.customPrice ?? roomType.basePrice) ? r : best
        );
        const nightlyRate = Number(targetRoom.customPrice ?? roomType.basePrice);
        const pricing = computeBookingPrice(nightlyRate, totalNights);

        if (expectedCurrency !== pricing.currency || expectedCents !== Math.round(pricing.totalAmount * 100)) {
          throw new BookingError("The rate changed. Refresh to review the new total.", 409);
        }
        const active = await tx.booking.count({ where: { userId: guestUserId, status: "PENDING", payments: { some: { gateway } } } });
        if (active >= 2) throw new BookingError("Finish your pending payments under My bookings first.", 409);
        const year = new Date().getFullYear();
        const bookingNumber = `HB-BK-${year}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;

        return tx.booking.create({
          data: {
            bookingNumber,
            userId: guestUserId,
            roomId: targetRoom.id,
            checkInDate,
            checkOutDate,
            adults: adultCount,
            children: childCount,
            totalNights,
            currency: pricing.currency || "USD",
            subTotal: pricing.subTotal,
            taxAmount: pricing.taxAmount,
            serviceCharge: pricing.serviceCharge,
            totalAmount: pricing.totalAmount,
            status: BookingStatus.PENDING,
            specialRequests: requestsText,
            payments: {
              create: [
                {
                  transactionId,
                  gateway,
                  amount: pricing.totalAmount,
                  currency: pricing.currency || "USD",
                  status: PaymentStatus.PENDING,
                  paymentMethod: paymentMethodDisplay,
                  paidAt: null,
                },
              ],
            },
          },
          include: { user: true, room: { include: { roomType: true } }, payments: true },
        });
      },
      { isolationLevel: "Serializable" }
    );

    try {
      const amount = Number(newBooking.totalAmount);
      const reference = newBooking.bookingNumber;
      const currency = newBooking.currency;
      const c = await checkout(newBooking.id, { reference, amount, currency });
      if (!matches(c, reference, amount, currency, config.mode) || c.status !== "open") throw Error("Invalid checkout response");
      const url = hostedUrl(c);
      await db.payment.update({ where: { transactionId, status: "PENDING" },
        data: { gatewayPayload: { checkoutId: c.id, paymentId: c.payment.id, expiresAt: c.expiresAt } } });
      return NextResponse.json({ success: true, data: { id: newBooking.id, url } });
    } catch {
      // No hosted link has been returned to the guest yet.
      await releaseHold(newBooking.id, "Could not open Payments.lk");
      throw new BookingError("Checkout could not start. Please return to guest details and try again.", 502);
    }
  } catch (error: any) {
    if (error instanceof BookingError) {
      return NextResponse.json({ success: false, error: error.message }, { status: error.status });
    }
    if (error?.code === "P2034") {
      return NextResponse.json(
        { success: false, error: "This room was just booked by someone else. Please try again." },
        { status: 409 }
      );
    }
    console.error("Error creating customer booking:", error);
    return NextResponse.json(
      { success: false, error: "Unable to start checkout. Check My bookings before retrying." },
      { status: 500 }
    );
  }
}
