import React from "react";
import { db } from "@/lib/db/client";
import { PaymentsManagement } from "@/features/admin/payments/payments-management";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Payment Transactions & Financial Ledger | HotellBos PMS",
  description: "Audit guest room payments, credit card authorizations, and settlement vouchers.",
};

export default async function AdminPaymentsPage() {
  let payments: any[] = [];
  let bookings: any[] = [];

  try {
    [payments, bookings] = await Promise.all([
      db.payment.findMany({
        include: {
          booking: {
            include: {
              user: true,
              room: {
                include: {
                  roomType: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      db.booking.findMany({
        include: {
          user: true,
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);
  } catch (err) {
    console.error("Error fetching payments in AdminPaymentsPage:", err);
  }

  const serializedPayments = payments.map((p) => ({
    id: p.id,
    transactionId: p.gateway === "payments.lk" ? (p.gatewayPayload as { paymentId?: string } | null)?.paymentId || p.booking.bookingNumber : p.transactionId,
    gateway: p.gateway,
    amount: Number(p.amount),
    currency: p.currency,
    status: p.status,
    paymentMethod: p.paymentMethod,
    paidAt: p.paidAt ? p.paidAt.toISOString() : null,
    createdAt: p.createdAt.toISOString(),
    booking: {
      id: p.booking?.id || "",
      bookingNumber: p.booking?.bookingNumber || "N/A",
      checkInDate: p.booking?.checkInDate ? p.booking.checkInDate.toISOString() : "",
      checkOutDate: p.booking?.checkOutDate ? p.booking.checkOutDate.toISOString() : "",
      totalAmount: p.booking?.totalAmount ? Number(p.booking.totalAmount) : 0,
      user: {
        firstName: p.booking?.user?.firstName || "Guest",
        lastName: p.booking?.user?.lastName || "Customer",
        email: p.booking?.user?.email || "",
      },
      room: p.booking?.room
        ? {
            roomNumber: p.booking.room.roomNumber,
            roomType: {
              name: p.booking.room.roomType?.name || "Suite",
            },
          }
        : undefined,
    },
  }));

  const pendingBookings = bookings.map((b) => ({
    id: b.id,
    bookingNumber: b.bookingNumber,
    guestName: `${b.user?.firstName || "Guest"} ${b.user?.lastName || ""}`,
    totalAmount: Number(b.totalAmount),
  }));

  return (
    <PaymentsManagement
      initialPayments={serializedPayments}
      pendingBookings={pendingBookings}
    />
  );
}
