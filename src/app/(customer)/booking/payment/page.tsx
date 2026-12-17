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

  const adults = Number(searchParams.get("adults")) || 2;
  const children = Number(searchParams.get("children")) || 0;
  const [quote, setQuote] = useState<{ totalAmount: number; currency: string; mode: string; nights: number; ratePerNight: number; subTotal: number }>();
  const nights = quote?.nights ?? 0;
  const pricePerNight = quote?.ratePerNight ?? 0;
  const money = (amount: number) => quote ? quote.currency + " " + amount.toFixed(2) : "...";
  const draft = searchParams.get("draft");
  const [guest, setGuest] = useState<Record<string, string>>({});
  React.useEffect(() => {
    const key = "hotel-checkout:" + draft;
    try {
      const entry = JSON.parse(sessionStorage.getItem(key) || "null");
      if (entry?.expires > Date.now() && entry.email) {
        setGuest(entry);
        return;
      }
      sessionStorage.removeItem(key);
    } catch { /* Storage unavailable; return to checkout. */ }
    router.replace("/booking/checkout?" + searchParams.toString());
  }, [draft, router, searchParams]);
  const { firstName, lastName, email, phone, country, arrivalTime, specialRequests } = guest;

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // The room's own photo, passed along from checkout
  const suiteImage = (() => {
    const img = searchParams.get("image") || "";
    // Only our own uploaded/static photos — never an arbitrary URL from the query string
    return img && /^\/(uploads|images)\/[\w./-]+$/.test(img) ? img : "/images/room-placeholder.svg";
  })();

  React.useEffect(() => {
    let active = true;
    setQuote(undefined);
    fetch("/api/v1/payments/quote?" + new URLSearchParams({ room, checkIn, checkOut }))
      .then(async r => {
        const q = await r.json();
        if (!r.ok) throw Error(q.error || "Sign in and review your stay.");
        if (active) setQuote(q);
      }).catch(e => { if (active) setErrorMessage(e.message); });
    return () => { active = false; };
  }, [room, checkIn, checkOut]);

  // Handle Form Submission & Real Database Booking
  const handleCompleteBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email || Number(guest.expires) <= Date.now()) return setErrorMessage("Please return to checkout to confirm your details.");
    if (isLoading || !quote || quote.mode === "disabled") return;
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
          paymentMethod: "payments.lk", draft,
          expectedCents: Math.round(quote.totalAmount * 100), expectedCurrency: quote.currency,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to confirm reservation.");
      }

      window.location.assign(data.data.url || "/booking/payment/result?booking=" + encodeURIComponent(data.data.id));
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
            <span className="text-brand-600 font-bold">Secure payment</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-brand-600 font-bold text-xs uppercase tracking-wide block mb-0.5">
                Step 2 of 3
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                Review & Pay
              </h1>
            </div>

            {/* Visual Stepper */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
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

              <section className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3 border-b border-neutral-100 pb-5">
                  <CreditCard className="text-brand-600" />
                  <h2 className="text-xl font-bold">Pay online with Payments.lk</h2>
                </div>
                <div className="mt-5 rounded-xl border border-brand-200 bg-brand-50/50 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                    <span>Full payment today</span>
                    <span className="text-brand-600">{money(quote?.totalAmount ?? 0)}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-neutral-600">Continue to Payments.lk to pay securely. Your reservation is confirmed only after we verify payment. We will email your voucher to {email}.</p>
                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold"><ShieldCheck className="h-4 w-4 text-emerald-700" /> Card details stay with the payment provider</div>
                </div>
                {quote?.mode === "disabled" && <p role="status" className="mt-4 text-sm text-amber-800">Online payments are temporarily unavailable. No booking has been made.</p>}
                {quote?.mode === "test" && <p className="mt-4 text-sm text-amber-800">Sandbox checkout. Use test cards only.</p>}
              </section>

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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 [overflow-wrap:anywhere] text-neutral-600">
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
                      Selected room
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
                        Suite Rate ({money(pricePerNight)} × {nights} nights)
                      </span>
                      <span className="font-semibold text-neutral-900">
                        {money(pricePerNight * nights)}
                      </span>
                    </div>

                    <div className="flex justify-between text-neutral-600">
                      <span>Taxes & Service Surcharges</span>
                      <span className="text-neutral-700 font-semibold">{quote && quote.totalAmount > quote.subTotal ? money(quote.totalAmount - quote.subTotal) : "Included"}</span>
                    </div>

                    <div className="border-t border-neutral-200 pt-3 flex justify-between items-baseline font-bold text-neutral-900 text-sm">
                      <div>
                        <span>Total Payable</span>
                        <span className="text-[10px] text-neutral-400 font-normal block">
                          Full payment online
                        </span>
                      </div>
                      <span className="text-2xl text-brand-600 font-bold">
                        {money(quote?.totalAmount ?? 0)}
                      </span>
                    </div>
                  </div>

                  {/* Submit CTA Button */}
                  <button
                    type="submit"

                    disabled={isLoading || !email || !quote || quote.mode === "disabled"}
                    className="w-full py-4 bg-brand-600 hover:bg-brand-700 active:scale-95 disabled:opacity-60 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center space-x-2 group cursor-pointer"
                  >
                    {isLoading ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Opening secure checkout...</span>
                      </div>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{quote?.mode === "disabled" ? "Online payment unavailable" : "Continue to Payments.lk"}</span>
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
