import React from "react";
import { db } from "@/lib/db/client";
import { BookingsManagement } from "@/features/admin/bookings/bookings-management";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Guest Reservations & Front Desk | HotellBos PMS",
  description: "Monitor and manage hotel reservations, guest folios, and walk-in check-ins.",
};

export default async function AdminBookingsPage() {
  let bookings: any[] = [];
  let rooms: any[] = [];

  try {
    [bookings, rooms] = await Promise.all([
      db.booking.findMany({
        include: {
          user: true,
          room: {
            include: {
              roomType: true,
              images: { take: 1 },
            },
          },
          payments: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      db.room.findMany({
        include: {
          roomType: true,
        },
        orderBy: [{ floor: "asc" }, { roomNumber: "asc" }],
      }),
    ]);
  } catch (err) {
    console.error("Error fetching bookings in AdminBookingsPage:", err);
  }

  // Serialize Decimals and Dates for Server-Client boundary
  const serializedBookings = bookings.map((b) => ({
    id: b.id,
    bookingNumber: b.bookingNumber,
    checkInDate: b.checkInDate.toISOString(),
    checkOutDate: b.checkOutDate.toISOString(),
    adults: b.adults,
    children: b.children,
    totalNights: b.totalNights,
    currency: b.currency,
    subTotal: Number(b.subTotal),
    taxAmount: Number(b.taxAmount),
    serviceCharge: Number(b.serviceCharge),
    totalAmount: Number(b.totalAmount),
    status: b.status,
    specialRequests: b.specialRequests,
    createdAt: b.createdAt.toISOString(),
    user: {
      id: b.user.id,
      firstName: b.user.firstName,
      lastName: b.user.lastName,
      email: b.user.email,
      phoneNumber: b.user.phoneNumber,
    },
    room: {
      id: b.room.id,
      roomNumber: b.room.roomNumber,
      floor: b.room.floor,
      customPrice: b.room.customPrice ? Number(b.room.customPrice) : null,
      roomType: {
        id: b.room.roomType.id,
        name: b.room.roomType.name,
        slug: b.room.roomType.slug,
        basePrice: Number(b.room.roomType.basePrice),
      },
      images: b.room.images?.map((img: any) => ({ imageUrl: img.imageUrl })) || [],
    },
    payments: b.payments.map((p: any) => ({
      id: p.id,
      amount: Number(p.amount),
      status: p.status,
      gateway: p.gateway,
      paymentMethod: p.paymentMethod,
      paidAt: p.paidAt ? p.paidAt.toISOString() : null,
    })),
  }));

  const availableRooms = rooms.map((r) => ({
    id: r.id,
    roomNumber: r.roomNumber,
    floor: r.floor,
    price: Number(r.customPrice || r.roomType.basePrice),
    roomTypeName: r.roomType.name,
  }));

  return (
    <BookingsManagement
      initialBookings={serializedBookings}
      availableRooms={availableRooms}
    />
  );
}
