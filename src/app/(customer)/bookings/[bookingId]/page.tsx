import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { getCurrentUserSession } from "@/lib/auth/session";
import { getHotelSettings } from "@/config/hotel-settings";
import { getCustomerBooking } from "@/features/bookings/server/customer-bookings";
import { CancelBookingButton } from "@/features/bookings/components/cancel-booking-button";
import {
  STATUS_LABEL,
  STATUS_VARIANT,
  formatMoney,
  formatStayDate,
} from "@/features/bookings/components/booking-format";

export const dynamic = "force-dynamic";

export default async function BookingDetailPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const session = await getCurrentUserSession();
  if (!session) redirect(`/login?redirect=/bookings/${(await params).bookingId}`);

  const b = await getCustomerBooking(session.userId, decodeURIComponent((await params).bookingId));
  if (!b) notFound();

  const online = b.paymentMethod?.startsWith("Payments.lk");
  const paid = b.paymentStatus === "COMPLETED";
  const settings = getHotelSettings();

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/bookings" className="text-xs text-brand-600 hover:underline">
        ← Back to bookings
      </Link>
      {online && b.status === "PENDING" && <Link className="block font-bold text-brand-600" href={"/booking/payment/result?booking=" + b.id}>Resume or verify payment</Link>}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Booking {b.bookingNumber}</h1>
          <p className="text-xs text-neutral-500 mt-1">Booked on {formatStayDate(b.createdAt.slice(0, 10))}</p>
        </div>
        <Badge variant={STATUS_VARIANT[b.status]}>{STATUS_LABEL[b.status]}</Badge>
      </div>

      <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
        <h2 className="font-semibold text-neutral-800">Reservation Details</h2>
        <div className="grid grid-cols-2 gap-4 text-sm text-neutral-600">
          <div><strong>Room:</strong> {b.roomTypeName} (No. {b.roomNumber})</div>
          <div><strong>Nights:</strong> {b.totalNights} {b.totalNights === 1 ? "Night" : "Nights"}</div>
          <div><strong>Check-in:</strong> {formatStayDate(b.checkInDate)} (from {settings.checkInTime})</div>
          <div><strong>Check-out:</strong> {formatStayDate(b.checkOutDate)} (until {settings.checkOutTime})</div>
          <div>
            <strong>Guests:</strong> {b.adults} {b.adults === 1 ? "Adult" : "Adults"}
            {b.children > 0 && `, ${b.children} ${b.children === 1 ? "Child" : "Children"}`}
          </div>
          <div><strong>Payment:</strong> {b.paymentMethod || "—"}</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-2 text-sm text-neutral-600">
        <h2 className="font-semibold text-neutral-800 mb-2">Price Breakdown</h2>
        <div className="flex justify-between"><span>Room charges</span><span>{formatMoney(b.subTotal, b.currency)}</span></div>
        {b.serviceCharge > 0 && (
          <div className="flex justify-between"><span>Service charge</span><span>{formatMoney(b.serviceCharge, b.currency)}</span></div>
        )}
        {b.taxAmount > 0 && (
          <div className="flex justify-between"><span>Taxes</span><span>{formatMoney(b.taxAmount, b.currency)}</span></div>
        )}
        <div className="flex justify-between font-semibold text-neutral-900 border-t border-neutral-100 pt-2">
          <span>{paid ? "Total paid" : online ? "Booking total" : "Total due at hotel"}</span>
          <span>{formatMoney(b.totalAmount, b.currency)}</span>
        </div>
      </div>

      {b.specialRequests && (
        <div className="bg-white p-6 rounded-xl border border-neutral-200 text-sm text-neutral-600">
          <h2 className="font-semibold text-neutral-800 mb-2">Notes</h2>
          <p>{b.specialRequests}</p>
        </div>
      )}

      {b.canCancel && (
        <div className="flex justify-end">
          <CancelBookingButton bookingId={b.id} bookingNumber={b.bookingNumber} />
        </div>
      )}
    </div>
  );
}
