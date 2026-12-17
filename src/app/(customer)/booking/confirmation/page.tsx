import React from "react";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db/client";
import { getCurrentUserSession } from "@/lib/auth/session";
import { isWithinCancellationWindow } from "@/features/bookings/server/customer-bookings";
import { CancelBookingButton } from "@/features/bookings/components/cancel-booking-button";
import { getHotelSettings } from "@/config/hotel-settings";
import {
  ConfirmationVoucher,
  VoucherBookingData,
  VoucherHotelSettings,
} from "@/features/bookings/components/confirmation-voucher";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reservation Confirmed & Guaranteed | HotellBos Luxury Suites",
  description: "Official 5-star HotellBos booking confirmation and guest travel voucher.",
};

export default async function BookingConfirmationPage({
  searchParams: query,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await query;
  const bookingNumber = (searchParams?.bookingNumber as string) || undefined;
  const bookingId = (searchParams?.id as string) || undefined;

  const session = await getCurrentUserSession();
  if (!session) notFound();
  const isStaff = session?.role === "ADMIN" || session?.role === "STAFF";

  let dbBooking: any = null;
  if (bookingId) {
    dbBooking = await db.booking.findUnique({
      where: { id: bookingId, ...(isStaff ? {} : { userId: session.userId }) },
      include: { user: true, room: { include: { roomType: true } }, payments: { orderBy: { createdAt: "desc" } } },
    });
  } else if (bookingNumber && session) {
    dbBooking = await db.booking.findFirst({
      where: { bookingNumber, ...(isStaff ? {} : { userId: session.userId }) },
      include: { user: true, room: { include: { roomType: true } }, payments: { orderBy: { createdAt: "desc" } } },
    });
  }
  if (!dbBooking) notFound();
  if (dbBooking.payments.some((p: { gateway: string; status: string }) => p.gateway === "payments.lk" && p.status !== "COMPLETED")) redirect("/booking/payment/result?booking=" + dbBooking.id);

  const canCancel =
    (dbBooking.status === "PENDING" || dbBooking.status === "CONFIRMED") &&
    isWithinCancellationWindow(dbBooking.createdAt);

  const rawSettings = getHotelSettings();
  const hotelSettings: VoucherHotelSettings = {
    hotelName: rawSettings.hotelName,
    tagline: rawSettings.tagline,
    domain: rawSettings.domain,
    contactEmail: rawSettings.contactEmail,
    contactPhone: rawSettings.contactPhone,
    address: rawSettings.address,
    checkInTime: rawSettings.checkInTime,
    checkOutTime: rawSettings.checkOutTime || "11:00",
    cancellationPolicy:
      rawSettings.cancellationPolicy || "",
  };

  // If a booking is found in database, serialize it
  let bookingData: VoucherBookingData;

  bookingData = {
      id: dbBooking.id,
      bookingNumber: dbBooking.bookingNumber,
      status: dbBooking.status,
      checkInDate: dbBooking.checkInDate ? dbBooking.checkInDate.toISOString() : new Date().toISOString(),
      checkOutDate: dbBooking.checkOutDate
        ? dbBooking.checkOutDate.toISOString()
        : new Date(Date.now() + 86400000 * 3).toISOString(),
      totalNights: dbBooking.totalNights || 3,
      adults: dbBooking.adults || 2,
      children: dbBooking.children || 0,
      currency: dbBooking.currency || "USD",
      subTotal: Number(dbBooking.subTotal || 0),
      taxAmount: Number(dbBooking.taxAmount || 0),
      serviceCharge: Number(dbBooking.serviceCharge || 0),
      totalAmount: Number(dbBooking.totalAmount || 0),
      specialRequests: dbBooking.specialRequests || null,
      createdAt: dbBooking.createdAt.toISOString(),
      user: {
        firstName: dbBooking.user?.firstName || "Alexander",
        lastName: dbBooking.user?.lastName || "Wright",
        email: dbBooking.user?.email || "alexander@example.com",
        phoneNumber: dbBooking.user?.phoneNumber || "+1 (555) 234-5678",
        country: dbBooking.user?.country || "United States",
      },
      room: {
        roomNumber: dbBooking.room?.roomNumber || "101",
        floor: dbBooking.room?.floor || 1,
        roomType: {
          name: dbBooking.room?.roomType?.name || "",
          slug: dbBooking.room?.roomType?.slug || "deluxe-oceanfront-suite",
          bedType: dbBooking.room?.roomType?.bedType || "1 Grand King Bed",
          sizeSqM: dbBooking.room?.roomType?.sizeSqM || 58,
        },
      },
      payments: (dbBooking.payments || []).map((p: any) => ({
        transactionId: p.gateway === "payments.lk" ? p.gatewayPayload?.paymentId : p.transactionId,
        gateway: p.gateway,
        amount: Number(p.amount),
        status: p.status,
        paymentMethod: p.paymentMethod,
        paidAt: p.paidAt ? p.paidAt.toISOString() : null,
      })),
    };

  return (
    <>
      <ConfirmationVoucher booking={bookingData} hotelSettings={hotelSettings} />
      {canCancel && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 print:hidden">
          <div className="border border-neutral-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-neutral-900">Need to cancel?</p>
              <p className="text-xs text-neutral-600">{hotelSettings.cancellationPolicy}</p>
            </div>
            <CancelBookingButton bookingId={dbBooking.id} bookingNumber={dbBooking.bookingNumber} />
          </div>
        </div>
      )}
    </>
  );
}
