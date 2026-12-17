import React from "react";
import { db } from "@/lib/db/client";
import { CustomersManagement } from "@/features/admin/customers/customers-management";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Guest Profiles & CRM Directory | HotellBos PMS",
  description: "Track guest loyalty tiers, lifetime stay spend, and contact dossiers.",
};

export default async function AdminCustomersPage() {
  let customers: any[] = [];

  try {
    customers = await db.user.findMany({
      where: { role: { name: "CUSTOMER" } },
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
  } catch (err) {
    console.error("Error fetching customers in AdminCustomersPage:", err);
  }

  // Filter or prioritize customers (or exclude ADMIN if desired, but show all registered guests)
  const customerGuests = customers.filter(
    (c) => c.role?.name === "CUSTOMER" || c.bookings.length > 0
  );

  const serializedCustomers = customerGuests.map((c) => ({
    id: c.id,
    firstName: c.firstName,
    lastName: c.lastName,
    email: c.email,
    phoneNumber: c.phoneNumber,
    country: c.country,
    avatarUrl: c.avatarUrl,
    createdAt: c.createdAt.toISOString(),
    role: {
      name: c.role?.name || "CUSTOMER",
    },
    bookings: c.bookings.map((b: any) => ({
      id: b.id,
      bookingNumber: b.bookingNumber,
      checkInDate: b.checkInDate.toISOString(),
      checkOutDate: b.checkOutDate.toISOString(),
      totalNights: b.totalNights,
      totalAmount: Number(b.totalAmount),
      status: b.status,
      room: b.room
        ? {
            roomNumber: b.room.roomNumber,
            roomType: {
              name: b.room.roomType?.name || "Suite",
            },
          }
        : undefined,
    })),
  }));

  return <CustomersManagement initialCustomers={serializedCustomers} />;
}
