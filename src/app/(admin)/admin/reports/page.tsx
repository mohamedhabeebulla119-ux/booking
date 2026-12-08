import React from "react";
import { db } from "@/lib/db/client";
import {
  ReportsAnalytics,
  BookingReportItem,
  RoomInventoryMetric,
  RoomTypePerformance,
} from "@/features/admin/reports/reports-analytics";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reports & Financial Analytics | HotellBos PMS",
  description:
    "Executive hospitality business intelligence, ADR, RevPAR, and revenue yield analytics for HotellBos.",
};

export default async function AdminReportsPage() {
  let bookings: any[] = [];
  let rooms: any[] = [];
  let roomTypes: any[] = [];

  try {
    const [bookingsList, roomsList, roomTypesList] = await Promise.all([
      db.booking.findMany({
        include: {
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          room: {
            include: {
              roomType: true,
            },
          },
          payments: {
            take: 1,
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      db.room.findMany({
        include: {
          roomType: true,
        },
        orderBy: { roomNumber: "asc" },
      }),
      db.roomType.findMany({
        include: {
          rooms: true,
        },
      }),
    ]);

    bookings = bookingsList;
    rooms = roomsList;
    roomTypes = roomTypesList;
  } catch (err) {
    console.error("Error fetching reports data in AdminReportsPage:", err);
  }

  // Serialize Bookings
  const serializedBookings: BookingReportItem[] = bookings.map((b) => ({
    id: b.id,
    bookingNumber: b.bookingNumber,
    guestName: `${b.user?.firstName || "Guest"} ${b.user?.lastName || ""}`.trim(),
    guestEmail: b.user?.email || "",
    roomNumber: b.room?.roomNumber || "N/A",
    roomTypeName: b.room?.roomType?.name || "Luxury Suite",
    checkInDate: b.checkInDate ? b.checkInDate.toISOString() : "",
    checkOutDate: b.checkOutDate ? b.checkOutDate.toISOString() : "",
    totalNights: b.totalNights || 1,
    totalAmount: Number(b.totalAmount || 0),
    subTotal: Number(b.subTotal || 0),
    taxAmount: Number(b.taxAmount || 0),
    serviceCharge: Number(b.serviceCharge || 0),
    currency: b.currency || "USD",
    status: b.status,
    createdAt: b.createdAt.toISOString(),
    paymentGateway: b.payments?.[0]?.gateway || "Cash at Front Desk",
    paymentStatus: b.payments?.[0]?.status || "PENDING",
  }));

  // Serialize Physical Rooms
  const serializedRooms: RoomInventoryMetric[] = rooms.map((r) => ({
    id: r.id,
    roomNumber: r.roomNumber,
    floor: r.floor,
    status: r.status,
    roomTypeName: r.roomType?.name || "Suite",
    basePrice: Number(r.customPrice || r.roomType?.basePrice || 0),
  }));

  // Serialize Room Types
  const serializedRoomTypes: RoomTypePerformance[] = roomTypes.map((rt) => ({
    id: rt.id,
    name: rt.name,
    basePrice: Number(rt.basePrice || 0),
    totalRooms: rt.rooms?.length || 0,
  }));

  return (
    <ReportsAnalytics
      bookings={serializedBookings}
      rooms={serializedRooms}
      roomTypes={serializedRoomTypes}
    />
  );
}
