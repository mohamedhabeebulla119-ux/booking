import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { RoleType, BookingStatus, PaymentStatus, RoomStatus } from "@prisma/client";
import { computeBookingPrice } from "@/utils/pricing";
import { getCurrentUserSession } from "@/lib/auth/session";
import { getHotelSettings } from "@/config/hotel-settings";
import { sendBookingInvoiceEmail } from "@/lib/email/booking-emails";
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
      paymentMethod = "property", // 'property' | 'card' | 'payhere'
      cardDetails,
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
    if (paymentMethod !== "property") {
      // Card / PayHere are not connected yet — never mark a booking as paid without a real payment
      return NextResponse.json({ success: false, error: "Online payment is not available yet. Please choose pay at the hotel." }, { status: 400 });
    }

    // 2. Payment details determination
    const isPaidOnline = paymentMethod === "card" || paymentMethod === "payhere";
    const initialBookingStatus = isPaidOnline ? BookingStatus.CONFIRMED : BookingStatus.PENDING;
    const initialPaymentStatus = isPaidOnline ? PaymentStatus.COMPLETED : PaymentStatus.PENDING;

    let gatewayName = "property_front_desk";
    let paymentMethodDisplay = "Pay upon arrival at Front Desk";

    if (paymentMethod === "card") {
      gatewayName = "stripe";
      const last4 = cardDetails?.number ? String(cardDetails.number).replace(/\D/g, "").slice(-4) : "0000";
      paymentMethodDisplay = `Credit Card (ending in ${last4})`;
    } else if (paymentMethod === "payhere") {
      gatewayName = "payhere";
      paymentMethodDisplay = "PayHere (Online Banking & LankaQR)";
    }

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
            status: initialBookingStatus,
            specialRequests: requestsText,
            payments: {
              create: [
                {
                  transactionId: `TXN-WEB-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
                  gateway: gatewayName,
                  amount: pricing.totalAmount,
                  currency: pricing.currency || "USD",
                  status: initialPaymentStatus,
                  paymentMethod: paymentMethodDisplay,
                  paidAt: isPaidOnline ? new Date() : null,
                },
              ],
            },
          },
          include: { user: true, room: { include: { roomType: true } }, payments: true },
        });
      },
      { isolationLevel: "Serializable" }
    );

    // Email the invoice (failure to send never blocks the booking)
    await sendBookingInvoiceEmail(newBooking.id);

    return NextResponse.json({
      success: true,
      data: {
        id: newBooking.id,
        bookingNumber: newBooking.bookingNumber,
        guestName: `${newBooking.user.firstName} ${newBooking.user.lastName}`,
        guestEmail: newBooking.user.email,
        roomNumber: newBooking.room.roomNumber,
        roomTypeName: newBooking.room.roomType.name,
        checkInDate: newBooking.checkInDate.toISOString(),
        checkOutDate: newBooking.checkOutDate.toISOString(),
        totalNights: newBooking.totalNights,
        totalAmount: Number(newBooking.totalAmount),
        currency: newBooking.currency,
        status: newBooking.status,
      },
      message: "Reservation confirmed successfully!",
    });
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
      { success: false, error: error.message || "Failed to process booking." },
      { status: 500 }
    );
  }
}
