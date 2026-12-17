"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  Printer,
  Copy,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  ShieldCheck,
  BedDouble,
  Users,
  CreditCard,
  Download,
  Share2,
  ExternalLink,
  ChevronRight,
  Info,
  Check,
} from "lucide-react";

export interface VoucherBookingData {
  id: string;
  bookingNumber: string;
  status: string;
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  adults: number;
  children: number;
  currency: string;
  subTotal: number;
  taxAmount: number;
  serviceCharge: number;
  totalAmount: number;
  specialRequests?: string | null;
  createdAt: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string | null;
    country?: string | null;
  };
  room: {
    roomNumber: string;
    floor: number;
    roomType: {
      name: string;
      slug: string;
      bedType?: string | null;
      sizeSqM?: number | null;
    };
  };
  payments: Array<{
    transactionId?: string | null;
    gateway: string;
    amount: number;
    status: string;
    paymentMethod?: string | null;
    paidAt?: string | null;
  }>;
}

export interface VoucherHotelSettings {
  hotelName: string;
  tagline: string;
  domain: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
}

interface ConfirmationVoucherProps {
  booking: VoucherBookingData;
  hotelSettings: VoucherHotelSettings;
}

export const ConfirmationVoucher: React.FC<ConfirmationVoucherProps> = ({
  booking,
  hotelSettings,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(booking.bookingNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  // Google Calendar Link Generator
  const generateGoogleCalendarUrl = () => {
    const startDate = new Date(booking.checkInDate)
      .toISOString()
      .replace(/-|:|\.\d\d\d/g, "")
      .substring(0, 8);
    const endDate = new Date(booking.checkOutDate)
      .toISOString()
      .replace(/-|:|\.\d\d\d/g, "")
      .substring(0, 8);

    const title = encodeURIComponent(
      `HotellBos Stay - ${booking.room.roomType.name} (Ref: ${booking.bookingNumber})`
    );
    const details = encodeURIComponent(
      `Official Reservation Folio: ${booking.bookingNumber}\nSuite: ${booking.room.roomType.name} (Room ${booking.room.roomNumber})\nCheck-in: ${hotelSettings.checkInTime}\nContact: ${hotelSettings.contactPhone}`
    );
    const location = encodeURIComponent(hotelSettings.address);

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startDate}/${endDate}&details=${details}&location=${location}`;
  };

  const isPaid =
    booking.payments.length > 0 &&
    booking.payments.some((p) => p.status === "COMPLETED");

  const latestPayment = booking.payments[0];

  return (
    <div className="min-h-screen bg-white text-neutral-800 pb-24 print:bg-white print:pb-0">
      {/* 1. Stepper Wizard Header (Hidden in Print) */}
      <section className="bg-white text-neutral-900 pt-8 pb-10 px-4 sm:px-6 lg:px-8 border-b border-neutral-200 print:hidden">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="flex items-center space-x-2 text-xs text-neutral-600">
            <Link href="/" className="hover:text-neutral-900 transition">
              Home
            </Link>
            <span>/</span>
            <Link href="/rooms" className="hover:text-neutral-900 transition">
              Suites
            </Link>
            <span>/</span>
            <span className="text-emerald-700 font-bold">Confirmation Voucher</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-emerald-700 font-bold text-xs uppercase tracking-wide block mb-0.5">
                Step 3 of 3 • Completed
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 flex items-center space-x-2.5">
                <span>Reservation Guaranteed</span>
                <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">
                  ✓
                </span>
              </h1>
            </div>

            {/* Stepper indicators */}
            <div className="flex items-center space-x-3 text-xs">
              <div className="flex items-center space-x-1.5 text-emerald-700 font-bold">
                <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-[11px]">
                  ✓
                </span>
                <span>Details</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-900/40" />
              <div className="flex items-center space-x-1.5 text-emerald-700 font-bold">
                <span className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-[11px]">
                  ✓
                </span>
                <span>Payment</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-900/40" />
              <div className="flex items-center space-x-1.5 text-neutral-900 font-bold">
                <span className="w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center text-[11px] shadow">
                  ✓
                </span>
                <span>Voucher</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Top Quick Actions Toolbar (Hidden in Print) */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-neutral-500">Official Folio:</span>
          <button
            onClick={handleCopy}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-neutral-200 rounded-xl text-xs font-mono font-bold text-neutral-800 shadow-sm hover:border-brand-600 transition"
            title="Click to copy booking reference"
          >
            <span>{booking.bookingNumber}</span>
            <Copy className="w-3.5 h-3.5 text-neutral-400" />
          </button>
          {copied && (
            <span className="text-xs text-emerald-600 font-bold animate-in fade-in">
              Copied to clipboard!
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2.5">
          <a
            href={generateGoogleCalendarUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-white hover:bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-700 shadow-sm transition"
          >
            <Calendar className="w-3.5 h-3.5 text-brand-600" />
            <span>Add to Calendar</span>
          </a>

          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Official Voucher</span>
          </button>
        </div>
      </div>

      {/* 3. Official Printable Luxury Guest Voucher Document */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4">
        <div
          id="voucher-document"
          className="bg-white rounded-2xl border border-neutral-200/90 shadow-sm p-6 sm:p-10 space-y-8 relative overflow-hidden print:border-none print:shadow-none print:p-2"
        >
          {/* Subtle Luxury Watermark / Background Accent */}

          {/* VOUCHER HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between pb-6 border-b border-neutral-200/90 gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow">
                  HB
                </div>
                <div>
                  <span className="font-bold text-neutral-900 text-lg tracking-wider block leading-none">
                    {hotelSettings.hotelName}
                  </span>
                  <span className="text-[10px] text-brand-600 font-bold uppercase tracking-wide">
                    {hotelSettings.tagline}
                  </span>
                </div>
              </div>
              <p className="text-xs text-neutral-500 pt-1 flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                <span>{hotelSettings.address}</span>
              </p>
              <p className="text-xs text-neutral-500 flex items-center space-x-3 pt-0.5">
                <span className="flex items-center space-x-1">
                  <Phone className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>{hotelSettings.contactPhone}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <Mail className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                  <span>{hotelSettings.contactEmail}</span>
                </span>
              </p>
            </div>

            {/* Voucher Status & Reference */}
            <div className="sm:text-right space-y-1.5">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-sm">
                ● {booking.status === "CONFIRMED" ? "Confirmed & Guaranteed" : "Pending Arrival Payment"}
              </span>
              <div className="font-mono text-xs text-neutral-400 block">
                Folio: <strong className="text-neutral-900 text-sm font-bold">{booking.bookingNumber}</strong>
              </div>
              <div className="text-[10px] text-neutral-400">
                Issued: {new Date(booking.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>

          {/* 4 KEY STAY ATTRIBUTES TILES */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-neutral-50/70 p-4 rounded-2xl border border-neutral-200/80">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                Check-In Date
              </span>
              <span className="font-bold text-neutral-900 text-sm sm:text-base">
                {new Date(booking.checkInDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span className="text-[11px] text-brand-600 font-semibold block">
                From {hotelSettings.checkInTime}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                Check-Out Date
              </span>
              <span className="font-bold text-neutral-900 text-sm sm:text-base">
                {new Date(booking.checkOutDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span className="text-[11px] text-neutral-500 font-medium block">
                Until {hotelSettings.checkOutTime}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                Stay Length
              </span>
              <span className="font-bold text-neutral-900 text-sm sm:text-base">
                {booking.totalNights} {booking.totalNights === 1 ? "Night" : "Nights"}
              </span>
              <span className="text-[11px] text-neutral-500 block">
                Private accommodation
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                Guest Party
              </span>
              <span className="font-bold text-neutral-900 text-sm sm:text-base">
                {booking.adults} Adults
              </span>
              <span className="text-[11px] text-neutral-500 block">
                {booking.children > 0 ? `${booking.children} Children` : "0 Children"}
              </span>
            </div>
          </div>

          {/* TWO COLUMNS: ACCOMMODATION & GUEST DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left: Accommodation Info */}
            <div className="space-y-3 p-5 rounded-2xl bg-white border border-neutral-200/90">
              <div className="flex items-center space-x-2 text-xs font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-100 pb-2">
                <BedDouble className="w-4 h-4 text-brand-600" />
                <span>Reserved Accommodation</span>
              </div>

              <div>
                <h3 className="font-bold text-base text-neutral-900">
                  {booking.room.roomType.name}
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Assigned Unit: <strong className="text-neutral-900">Room #{booking.room.roomNumber}</strong> (Floor {booking.room.floor})
                </p>
              </div>

              <div className="text-xs text-neutral-600 space-y-1 pt-1 font-light">
                {booking.room.roomType.bedType && (
                  <p>• Bedding: {booking.room.roomType.bedType}</p>
                )}
                {booking.room.roomType.sizeSqM && (
                  <p>• Suite Dimensions: {booking.room.roomType.sizeSqM} sq. meters</p>
                )}
                <p>• Amenities: High-Speed Wi-Fi, Ocean View Teak Balcony, En-suite Marble Bath</p>
              </div>
            </div>

            {/* Right: Guest Information */}
            <div className="space-y-3 p-5 rounded-2xl bg-white border border-neutral-200/90">
              <div className="flex items-center space-x-2 text-xs font-bold text-neutral-400 uppercase tracking-wider border-b border-neutral-100 pb-2">
                <Users className="w-4 h-4 text-brand-600" />
                <span>Lead Guest Details</span>
              </div>

              <div>
                <h3 className="font-bold text-base text-neutral-900">
                  {booking.user.firstName} {booking.user.lastName}
                </h3>
                <p className="text-xs font-mono text-neutral-500 mt-0.5">
                  {booking.user.email}
                </p>
              </div>

              <div className="text-xs text-neutral-600 space-y-1 pt-1">
                <p>• Contact Phone: <span className="font-mono">{booking.user.phoneNumber || "Not provided"}</span></p>
                <p>• Country of Residence: {booking.user.country || "United States"}</p>
                {booking.specialRequests && (
                  <p className="text-[11px] text-neutral-500 italic pt-1 border-t border-neutral-100">
                    Preferences: {booking.specialRequests}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* ITEMIZED FINANCIAL AUDIT STATEMENT */}
          <div className="p-5 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-neutral-200/80 pb-2.5">
              <span className="font-bold uppercase tracking-wider text-neutral-700 flex items-center space-x-1.5">
                <CreditCard className="w-4 h-4 text-brand-600" />
                <span>Financial Folio & Settlement Statement</span>
              </span>
              <span className="font-mono text-[11px] text-neutral-500">
                All rates in {booking.currency}
              </span>
            </div>

            <div className="space-y-2 text-neutral-600">
              <div className="flex justify-between">
                <span>Room Charges ({booking.totalNights} nights)</span>
                <span className="font-semibold text-neutral-900">
                  {booking.currency} {booking.subTotal.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>VAT / City Hotel Taxes</span>
                <span className="font-semibold text-neutral-900">
                  {booking.taxAmount > 0 ? `${booking.currency} ${booking.taxAmount.toLocaleString()}` : "Included"}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Service Surcharge</span>
                <span className="font-semibold text-neutral-900">
                  {booking.serviceCharge > 0 ? `${booking.currency} ${booking.serviceCharge.toLocaleString()}` : "Included"}
                </span>
              </div>

              <div className="pt-2 border-t border-neutral-200 flex justify-between items-baseline font-bold text-neutral-900 text-sm">
                <span>Total Reservation Value</span>
                <span className="text-xl text-neutral-900 font-bold">
                  {booking.currency} {booking.totalAmount.toFixed(2)}
                </span>
              </div>

              <div className="pt-2 border-t border-neutral-200 flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-neutral-900">Settlement Status:</span>{" "}
                  <span className="text-neutral-600">
                    {latestPayment?.paymentMethod || "Pay at Front Desk"}
                  </span>
                </div>
                <div>
                  {isPaid ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      {latestPayment?.paymentMethod?.includes("sandbox") ? "Test payment" : "Paid in Full"} ({booking.currency} {booking.totalAmount.toFixed(2)})
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 font-bold">
                      Payable at Check-in: {booking.currency} {booking.totalAmount.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* CHECK-IN POLICIES & CONCIERGE INFORMATION */}
          <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 space-y-3 text-xs text-neutral-600">
            <h4 className="font-bold text-neutral-900 uppercase tracking-wider text-[11px] flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-brand-600" />
              <span>Important Arrival & Check-In Guide</span>
            </h4>

            <ul className="space-y-1.5 text-[11px] leading-relaxed">
              <li className="flex items-start space-x-2">
                <span className="text-brand-600 font-bold">•</span>
                <span>
                  <strong>Identification:</strong> Lead guest must present a valid government-issued photo ID (passport, national ID, or driver&apos;s license) at check-in.
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-brand-600 font-bold">•</span>
                <span>
                  <strong>Cancellation Policy:</strong> {hotelSettings.cancellationPolicy}
                </span>
              </li>
              <li className="flex items-start space-x-2">
                <span className="text-brand-600 font-bold">•</span>
                <span>
                  <strong>Concierge & Front Desk:</strong> Available 24 hours daily. For airport luxury transfer or late arrival, please call{" "}
                  <strong className="text-neutral-900">{hotelSettings.contactPhone}</strong> or email{" "}
                  <strong className="text-neutral-900">{hotelSettings.contactEmail}</strong>.
                </span>
              </li>
            </ul>
          </div>

          {/* VOUCHER FOOTER & VERIFICATION STAMP */}
          <div className="pt-4 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between text-[10px] text-neutral-400 gap-2">
            <div>
              <span>Official Electronic Travel Document • {hotelSettings.domain}</span>
            </div>
            <div className="font-mono text-center sm:text-right">
              VERIFIED PMS RESERVATION #{booking.bookingNumber}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Bottom Navigation & Help Banner (Hidden in Print) */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <Link
          href="/"
          className="text-xs font-bold text-neutral-600 hover:text-neutral-900 transition flex items-center space-x-1"
        >
          <span>← Back to Hotel Home</span>
        </Link>

        <div className="flex items-center space-x-3">
          <Link
            href="/admin/bookings"
            className="px-4 py-2 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-700 text-xs font-bold shadow-sm transition"
          >
            View in Admin PMS →
          </Link>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md transition"
          >
            Print Travel Voucher
          </button>
        </div>
      </div>
    </div>
  );
};
