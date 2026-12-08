import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { getCurrentUserSession } from "@/lib/auth/session";
import { getCustomerBookings } from "@/features/bookings/server/customer-bookings";
import { CancelBookingButton } from "@/features/bookings/components/cancel-booking-button";
import {
  STATUS_LABEL,
  STATUS_VARIANT,
  formatMoney,
  formatStayDate,
} from "@/features/bookings/components/booking-format";

export const dynamic = "force-dynamic";

export default async function BookingsHistoryPage() {
  const session = await getCurrentUserSession();
  if (!session) redirect("/login?redirect=/bookings");

  const bookings = await getCustomerBookings(session.userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">My Bookings</h1>
        <p className="text-xs text-neutral-500 mt-1">Review past and upcoming reservations</p>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center space-y-3">
          <p className="text-sm text-neutral-600">You have no bookings yet.</p>
          <Link href="/rooms" className="inline-block px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium">
            Find a room
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-neutral-200 overflow-x-auto shadow-sm">
          <table className="min-w-full divide-y divide-neutral-200 text-sm">
            <thead className="bg-neutral-50 text-neutral-600 font-semibold">
              <tr>
                <th className="px-4 py-3 text-left">Booking Ref</th>
                <th className="px-4 py-3 text-left">Room</th>
                <th className="px-4 py-3 text-left">Dates</th>
                <th className="px-4 py-3 text-left">Total</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-medium text-neutral-900">{b.bookingNumber}</td>
                  <td className="px-4 py-3 text-neutral-600">{b.roomTypeName}</td>
                  <td className="px-4 py-3 text-neutral-600">
                    {formatStayDate(b.checkInDate)} – {formatStayDate(b.checkOutDate)}
                  </td>
                  <td className="px-4 py-3 text-neutral-900 font-medium">{formatMoney(b.totalAmount, b.currency)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={STATUS_VARIANT[b.status]}>{STATUS_LABEL[b.status]}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3 whitespace-nowrap">
                    <Link href={`/bookings/${b.bookingNumber}`} className="text-brand-600 hover:underline text-xs">
                      View Details
                    </Link>
                    {b.canCancel && <CancelBookingButton bookingId={b.id} bookingNumber={b.bookingNumber} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
