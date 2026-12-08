"use client";

import React, { useState, Suspense } from "react";
import { useHotelInfo } from "@/features/settings/use-hotel-info";
import { isoDateFromToday } from "@/utils/date";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Check,
  ShieldCheck,
  CreditCard,
  Building,
  Lock,
  ChevronRight,
  ArrowRight,
  AlertCircle,
  Calendar,
  Users,
  Clock,
  HelpCircle,
  CheckCircle2,
} from "lucide-react";

function BookingPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hotel = useHotelInfo();

  // Read URL query parameters from Step 1 (Checkout)
  const room = searchParams.get("room") || "deluxe-oceanfront-suite";
  const roomName = searchParams.get("roomName") || "";
  const checkIn = searchParams.get("checkIn") || isoDateFromToday(1);
  const checkOut = searchParams.get("checkOut") || isoDateFromToday(3);
  const nights = Number(searchParams.get("nights")) || 3;
  const adults = Number(searchParams.get("adults")) || 2;
  const children = Number(searchParams.get("children")) || 0;
  const pricePerNight = Number(searchParams.get("pricePerNight")) || 280;
  const rawTotal = Number(searchParams.get("total")) || pricePerNight * nights;

  // Guest Info from Step 1
  const firstName = searchParams.get("firstName") || "Alexander";
  const lastName = searchParams.get("lastName") || "Wright";
  const email = searchParams.get("email") || "alexander@example.com";
  const phone = searchParams.get("phone") || "+1 (555) 234-5678";
  const country = searchParams.get("country") || "United States";
  const arrivalTime = searchParams.get("arrivalTime") || "";
  const specialRequests = searchParams.get("specialRequests") || "";

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState<"property" | "card" | "payhere">("property");
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState(`${firstName} ${lastName}`);
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // The room's own photo, passed along from checkout
  const suiteImage = (() => {
    const img = searchParams.get("image") || "";
    // Only our own uploaded/static photos — never an arbitrary URL from the query string
    return img && /^\/(uploads|images)\/[\w./-]+$/.test(img) ? img : "/images/room-placeholder.svg";
  })();

  // Format Card Number (XXXX XXXX XXXX XXXX)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").substring(0, 16);
    const formatted = val.match(/.{1,4}/g)?.join(" ") || val;
    setCardNumber(formatted);
  };

  // Format Expiry (MM/YY)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").substring(0, 4);
    if (val.length >= 2) {
      setCardExpiry(`${val.substring(0, 2)}/${val.substring(2)}`);
    } else {
      setCardExpiry(val);
    }
  };

  // Handle Form Submission & Real Database Booking
  const handleCompleteBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (paymentMethod === "card") {
      if (cardNumber.replace(/\s/g, "").length < 15) {
        setErrorMessage("Please enter a valid 16-digit credit card number.");
        return;
      }
      if (!cardExpiry || cardExpiry.length < 5) {
        setErrorMessage("Please enter card expiry (MM/YY).");
        return;
      }
      if (!cardCvc || cardCvc.length < 3) {
        setErrorMessage("Please enter a 3 or 4-digit security code (CVC).");
        return;
      }
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/v1/customer/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          country,
          room,
          roomName,
          checkIn,
          checkOut,
          adults,
          children,
          nights,
          pricePerNight,
          arrivalTime,
          specialRequests,
          paymentMethod,
          cardDetails:
            paymentMethod === "card"
              ? {
                  number: cardNumber.replace(/\s/g, ""),
                  name: cardName,
                  expiry: cardExpiry,
                }
              : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to confirm reservation.");
      }

      // Forward to confirmation voucher page (the booking UUID acts as the access key)
      router.push(`/booking/confirmation?id=${encodeURIComponent(data.data.id)}`);
    } catch (err: any) {
      console.error("Booking submission error:", err);
      setErrorMessage(err.message || "An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-neutral-800 pb-24">
      {/* 1. Stepper Wizard Header */}
      <section className="bg-white text-neutral-900 pt-8 pb-10 px-4 sm:px-6 lg:px-8 border-b border-neutral-200">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center space-x-2 text-xs text-neutral-600">
            <Link href="/" className="hover:text-neutral-900 transition">Home</Link>
            <span>/</span>
            <Link href="/rooms" className="hover:text-neutral-900 transition">Suites</Link>
            <span>/</span>
            <Link
              href={`/booking/checkout?${searchParams.toString()}`}
              className="hover:text-neutral-900 transition"
            >
              Guest Details
            </Link>
            <span>/</span>
            <span className="text-brand-600 font-bold">Payment & Guarantee</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-brand-600 font-bold text-xs uppercase tracking-wide block mb-0.5">
                Step 2 of 3
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                Payment & Reservation Guarantee
              </h1>
            </div>

            {/* Visual Stepper */}
            <div className="flex items-center space-x-3 text-xs">
              <Link
                href={`/booking/checkout?${searchParams.toString()}`}
                className="flex items-center space-x-2 text-emerald-700 hover:text-emerald-300 font-bold transition"
              >
                <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center text-xs">
                  ✓
                </span>
                <span>Details</span>
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-900/40" />
              <div className="flex items-center space-x-2 text-neutral-900 font-bold">
                <span className="w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs shadow-md">
                  2
                </span>
                <span>Payment</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-900/40" />
              <div className="flex items-center space-x-2 text-neutral-900/40">
                <span className="w-6 h-6 rounded-full bg-neutral-100 text-neutral-900/40 flex items-center justify-center text-xs">
                  3
                </span>
                <span>Confirmation</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Main Content Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4">
        <form onSubmit={handleCompleteBooking}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Payment Options & Reassurances (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Error Message */}
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start space-x-3 text-xs text-red-800 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Payment Method Selection Card */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200/90 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                  <h2 className="text-lg sm:text-xl font-bold text-neutral-900 flex items-center space-x-2">
                    <CreditCard className="w-5 h-5 text-brand-600" />
                    <span>Select Payment Preference</span>
                  </h2>
                  <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold border border-emerald-200 flex items-center space-x-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>256-Bit SSL Encrypted</span>
                  </span>
                </div>

                <div className="space-y-3.5">
                  {/* OPTION 1: Pay at the Property (Front Desk) */}
                  <label
                    className={`block p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                      paymentMethod === "property"
                        ? "border-brand-600 bg-brand-600/5 ring-2 ring-brand-600/20 shadow-sm"
                        : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50/50"
                    }`}
                  >
                    <div className="flex items-start space-x-3.5">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="property"
                        checked={paymentMethod === "property"}
                        onChange={() => setPaymentMethod("property")}
                        className="mt-1 accent-brand-600 w-4 h-4 cursor-pointer"
                      />
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-neutral-900 text-sm">
                            Pay at the hotel
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">No online payment</span>
                        </div>
                        <p className="text-xs text-neutral-600 leading-relaxed font-light">
                          Nothing is charged online. Your booking request goes to the hotel and you get an email when it is confirmed. Pay at the hotel reception when you check in.
                        </p>
                      </div>
                    </div>
                  </label>

                </div>
              </div>

              {/* Guest Profile Review Card */}
              <div className="bg-white rounded-2xl p-6 border border-neutral-200/90 shadow-sm space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                  <span className="font-bold text-neutral-900 uppercase tracking-wider text-[11px]">
                    Lead Guest Information
                  </span>
                  <Link
                    href={`/booking/checkout?${searchParams.toString()}`}
                    className="text-brand-600 font-bold hover:underline"
                  >
                    Edit Details →
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-3 text-neutral-600">
                  <div>
                    <span className="text-neutral-400 block text-[10px]">Guest Name</span>
                    <span className="font-bold text-neutral-900 text-sm">
                      {firstName} {lastName}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-400 block text-[10px]">Email (For Voucher)</span>
                    <span className="font-mono text-neutral-800">{email}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 block text-[10px]">Phone Number</span>
                    <span className="font-mono text-neutral-800">{phone}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 block text-[10px]">Estimated Arrival</span>
                    <span className="font-medium text-neutral-800">{arrivalTime}</span>
                  </div>
                </div>

                {specialRequests && (
                  <div className="pt-2 border-t border-neutral-100">
                    <span className="text-neutral-400 block text-[10px]">Special Requests:</span>
                    <p className="text-neutral-700 italic mt-0.5">&ldquo;{specialRequests}&rdquo;</p>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Sticky Summary & Complete Action (5 cols) */}
            <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-sm overflow-hidden">
                {/* Suite Preview Banner */}
                <div className="relative h-44 w-full bg-neutral-100">
                  <Image
                    src={suiteImage}
                    alt={roomName}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/35" />
                  <div className="absolute bottom-3 left-4 text-white">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-brand-600 block">
                      Confirmed Suite
                    </span>
                    <h3 className="text-lg font-bold">
                      {roomName}
                    </h3>
                  </div>
                </div>

                {/* Stay Dates & Capacity Breakdown */}
                <div className="p-6 space-y-5">
                  <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200/80 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-neutral-400 font-bold uppercase block">
                          Check-in
                        </span>
                        <span className="font-bold text-neutral-900">{checkIn}</span>
                        {hotel && <span className="text-[10px] text-neutral-500 block">From {hotel.checkInTime}</span>}
                      </div>
                      <div className="w-px h-8 bg-neutral-200" />
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-neutral-400 font-bold uppercase block">
                          Check-out
                        </span>
                        <span className="font-bold text-neutral-900">{checkOut}</span>
                        {hotel && <span className="text-[10px] text-neutral-500 block">Until {hotel.checkOutTime}</span>}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-neutral-200/60 flex items-center justify-between text-neutral-600">
                      <span>Total Stay Duration:</span>
                      <span className="font-bold text-brand-600 bg-brand-600/10 px-2.5 py-0.5 rounded-full text-xs">
                        {nights} {nights === 1 ? "night" : "nights"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-neutral-600">
                      <span>Guests:</span>
                      <span className="font-semibold text-neutral-900">
                        {adults} Adults {children > 0 ? `• ${children} Children` : ""}
                      </span>
                    </div>
                  </div>

                  {/* Financial Itemized Ledger */}
                  <div className="space-y-2.5 text-xs text-neutral-600">
                    <div className="flex justify-between">
                      <span>
                        Suite Rate (${pricePerNight} × {nights} nights)
                      </span>
                      <span className="font-semibold text-neutral-900">
                        ${pricePerNight * nights}
                      </span>
                    </div>

                    <div className="flex justify-between text-neutral-600">
                      <span>Taxes & Service Surcharges</span>
                      <span className="text-neutral-700 font-semibold">{hotel ? (hotel.taxPricingMode === "INCLUDED" ? "Included" : "Added at confirmation") : ""}</span>
                    </div>

                    <div className="border-t border-neutral-200 pt-3 flex justify-between items-baseline font-bold text-neutral-900 text-sm">
                      <div>
                        <span>Total Payable</span>
                        <span className="text-[10px] text-neutral-400 font-normal block">
                          {paymentMethod === "property"
                            ? "Pay at Hotel Reception"
                            : "Charged to card today"}
                        </span>
                      </div>
                      <span className="text-2xl text-brand-600 font-bold">
                        ${rawTotal}
                      </span>
                    </div>
                  </div>

                  {/* Submit CTA Button */}
                  <button
                    type="submit"
                    onClick={handleCompleteBooking}
                    disabled={isLoading}
                    className="w-full py-4 bg-brand-600 hover:bg-brand-700 active:scale-95 disabled:opacity-60 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center space-x-2 group cursor-pointer"
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Confirming Reservation...</span>
                      </div>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Complete Reservation & Issue Voucher</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>

                  {/* Cancellation policy (admin Settings) */}
                  {hotel?.cancellationPolicy && (
                    <div className="pt-2 border-t border-neutral-100 text-[11px] text-neutral-600 flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{hotel.cancellationPolicy}</span>
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BookingPaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center p-8 text-xs text-neutral-500">
          Loading secure payment portal...
        </div>
      }
    >
      <BookingPaymentContent />
    </Suspense>
  );
}
