"use client";

import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min";

import React, { useState, useEffect, Suspense } from "react";
import { useHotelInfo } from "@/features/settings/use-hotel-info";
import { isoDateFromToday } from "@/utils/date";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { VerifyEmailDialog } from "@/features/bookings/components/verify-email-dialog";
import {
  ShieldCheck,
  CheckCircle,
  Calendar as CalendarIcon,
  Users,
  Lock,
  ArrowRight,
  Clock,
  ChevronRight,
  AlertCircle,
  HelpCircle,
} from "lucide-react";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const regions = getCountries().map(code => ({
  code, name: regionNames.of(code) || code, prefix: "+" + getCountryCallingCode(code),
})).sort((a, b) => a.name.localeCompare(b.name, "en"));

const arrivalOptions = [
  "2 PM – Normal check-in",
  "6 PM – Evening arrival",
  "11 PM – Late arrival",
  "10 AM – Early check-in request"
];

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hotel = useHotelInfo();
  const { user } = useAuth();

  // Read URL query parameters
  const rawRoom = searchParams.get("room") || "deluxe-oceanfront-suite";
  const rawRoomName = searchParams.get("roomName") || "";
  const checkIn = searchParams.get("checkIn") || isoDateFromToday(1);
  const checkOut = searchParams.get("checkOut") || isoDateFromToday(3);
  const adults = Number(searchParams.get("adults")) || 2;
  const children = Number(searchParams.get("children")) || 0;
  const nights = Number(searchParams.get("nights")) || 3;
  const basePricePerNight = Number(searchParams.get("pricePerNight")) || 280;

  // Form states
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [residence, setResidence] = useState<CountryCode>("US");
  const [phoneRegion, setPhoneRegion] = useState<CountryCode>("US");
  const country = regionNames.of(residence) || residence;
  const [phoneNumber, setPhoneNumber] = useState("");
  const parsedPhone = parsePhoneNumberFromString(phoneNumber.trim(), {
    defaultCountry: phoneRegion, extract: false,
  });
  const contactNumber = parsedPhone?.isPossible() &&
    parsedPhone.countryCallingCode === getCountryCallingCode(phoneRegion)
    ? parsedPhone.formatInternational() : "";
  const [arrivalTime, setArrivalTime] = useState(arrivalOptions[0]);
  const [specialRequests, setSpecialRequests] = useState("");

  // Policy checkbox
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);

  const isStaff = user?.role === "ADMIN" || user?.role === "STAFF";
  const isGuestSignedIn = !!user && !isStaff;

  // Auto-fill if user logged in
  useEffect(() => {
    if (user) {
      if (user.role === "ADMIN" || user.role === "STAFF") return;
      if (user.firstName && !firstName) setFirstName(user.firstName);
      if (user.lastName && !lastName && user.lastName !== "Guest") setLastName(user.lastName);
      if (user.email && user.role !== "ADMIN" && user.role !== "STAFF") setEmail(user.email);
    }
  }, [user]);

  // Compute live financial totals
  const grandTotal = basePricePerNight * nights;

  // The room's own photo, passed along from the rooms page
  const roomImageParam = searchParams.get("image") || "";
  const suiteImage = (() => {
    const img = roomImageParam;
    // Only our own uploaded/static photos — never an arbitrary URL from the query string
    return img && /^\/(uploads|images)\/[\w./-]+$/.test(img) ? img : "/images/room-placeholder.svg";
  })();

  const goToPayment = () => {
    setIsSubmitting(true);
    const paymentParams = new URLSearchParams({
      room: rawRoom,
      roomName: rawRoomName,
      checkIn,
      checkOut,
      nights: nights.toString(),
      adults: adults.toString(),
      children: children.toString(),
      pricePerNight: basePricePerNight.toString(),
      roomSubtotal: grandTotal.toString(),
      total: grandTotal.toString(),
      image: roomImageParam,
    });
    const draft = crypto.randomUUID();
    try {
      sessionStorage.setItem("hotel-checkout:" + draft, JSON.stringify({
        firstName, lastName, email, phone: contactNumber,
        country, arrivalTime, specialRequests, expires: Date.now() + 1800000,
      }));
    } catch {
      setFormError("Allow session storage to continue checkout.");
      return;
    }
    paymentParams.set("draft", draft);
    router.push(`/booking/payment?${paymentParams.toString()}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (isStaff) {
      setFormError("You are signed in as hotel staff. Use Admin → Bookings → Walk-in booking, or sign out to book as a guest.");
      return;
    }

    if (!firstName.trim() || !lastName.trim()) {
      setFormError("Please enter your first and last name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setFormError("Please enter a valid email address for your confirmation voucher.");
      return;
    }
    if (!contactNumber) {
      setFormError("Please enter a valid phone number for the selected calling code.");
      return;
    }
    if (!agreedToTerms) {
      setFormError("Please agree to the HotellBos booking terms and cancellation policy.");
      return;
    }

    if (isGuestSignedIn && user?.email?.toLowerCase() === email.trim().toLowerCase()) {
      goToPayment();
      return;
    }
    // Not signed in (or a different email): confirm the email with a one-time code first
    setVerifyOpen(true);
  };

  return (
    <div className="min-h-screen bg-white text-neutral-800 pb-24">
      {verifyOpen && (
        <VerifyEmailDialog
          email={email.trim()}
          onClose={() => setVerifyOpen(false)}
          onVerified={() => {
            setVerifyOpen(false);
            goToPayment();
          }}
        />
      )}
      {/* 1. Header Stepper Wizard */}
      <section className="bg-white text-neutral-900 pt-8 pb-10 px-4 sm:px-6 lg:px-8 border-b border-neutral-200">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center space-x-2 text-xs text-neutral-600">
            <Link href="/" className="hover:text-neutral-900 transition">Home</Link>
            <span>/</span>
            <Link href="/rooms" className="hover:text-neutral-900 transition">Suites</Link>
            <span>/</span>
            <span className="text-brand-600 font-bold">Secure Checkout</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-brand-600 font-bold text-xs uppercase tracking-wide block mb-0.5">
                Step 1 of 3
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
                Guest Details & Reservation Summary
              </h1>
            </div>

            {/* Visual Stepper */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs">
              <div className="flex items-center space-x-2 text-neutral-900 font-bold">
                <span className="w-6 h-6 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs">
                  1
                </span>
                <span>Details</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-900/40" />
              <div className="flex items-center space-x-2 text-neutral-600">
                <span className="w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 flex items-center justify-center text-xs">
                  2
                </span>
                <span>Payment</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-900/40" />
              <div className="flex items-center space-x-2 text-neutral-600">
                <span className="w-6 h-6 rounded-full bg-neutral-100 text-neutral-600 flex items-center justify-center text-xs">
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
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT COLUMN: Guest Information & Addons (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Form Validation Alert */}
              {formError && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start space-x-3 text-xs text-red-800 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Guest Contact Information Card */}
              <div className="bg-white rounded-2xl p-4 sm:p-8 border border-neutral-200/90 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                  <h2 className="text-lg sm:text-xl font-bold text-neutral-900">
                    Lead Guest Information
                  </h2>
                  <span className="text-[11px] text-neutral-400 font-medium">* Required fields</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">
                      First Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Alexander"
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Wright"
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-bold text-neutral-700 mb-1.5">
                      Email Address * <span className="font-normal text-neutral-400">(Your official booking voucher will be sent here)</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      readOnly={isGuestSignedIn}
                      placeholder="you@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">
                      Country of Residence
                    </label>
                    <select
                      aria-label="Country of residence"
                      autoComplete="country"
                      value={residence}
                      onChange={(e) => {
                        const code = e.target.value as CountryCode;
                        setResidence(code);
                        setPhoneRegion(code);
                      }}
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50 cursor-pointer"
                    >
                      {regions.map(({ code, name }) => (
                        <option key={code} value={code}>{name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-neutral-700 mb-1.5">
                      Phone Number *
                    </label>
                    <div className="flex max-[380px]:flex-col gap-2">
                      <select
                        aria-label="Phone country code"
                        value={phoneRegion}
                        onChange={(e) => setPhoneRegion(e.target.value as CountryCode)}
                        className="w-full min-[381px]:w-28 shrink-0 truncate px-2 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50 text-xs"
                      >
                        {regions.map(({ code, name, prefix }) => (
                          <option key={code} value={code}>{prefix} ({code}) {name}</option>
                        ))}
                      </select>
                      <input
                        type="tel"
                        required
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        aria-label="Phone number" autoComplete="tel-national" inputMode="tel" maxLength={32} placeholder="Phone number"
                        className="min-w-0 min-[381px]:flex-1 px-3 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Arrival & Special Requests Card */}
              <div className="bg-white rounded-2xl p-4 sm:p-8 border border-neutral-200/90 shadow-sm space-y-4">
                <h3 className="text-lg font-bold text-neutral-900">
                  Arrival Time & Special Requests
                </h3>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-neutral-700 mb-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-brand-600" />
                      <span>Estimated Check-in Arrival Window</span>
                    </label>
                    <select
                      aria-label="Estimated check-in arrival time"
                      value={arrivalTime}
                      onChange={(e) => setArrivalTime(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50 cursor-pointer"
                    >
                      {arrivalOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-neutral-700 mb-1">
                      Special Requests <span className="font-normal text-neutral-400">(Optional)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="e.g. High floor preference, quiet corner suite, extra feather pillows, or airport flight number."
                      className="w-full px-4 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 text-xs bg-neutral-50/50"
                    />
                  </div>
                </div>
              </div>

              {/* Policy & Terms Acceptance Guard */}
              <div className="bg-white rounded-2xl p-4 sm:p-8 border border-neutral-200/90 shadow-sm space-y-4">
                <label className="flex items-start space-x-3 text-xs text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="mt-0.5 accent-brand-600 w-4 h-4 cursor-pointer shrink-0"
                  />
                  <span className="leading-relaxed">
                    I have read and agree to the <strong>HotellBos Booking Terms</strong>,{" "}
                    <strong>Cancellation Policy</strong>{hotel?.cancellationPolicy ? ` (${hotel.cancellationPolicy})` : ""}, and{" "}
                    <strong>Privacy Notice</strong>.
                  </span>
                </label>
              </div>
            </div>

            {/* RIGHT COLUMN: Sticky Reservation & Financial Summary (5 Cols) */}
            <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="bg-white rounded-2xl border border-neutral-200/90 shadow-sm overflow-hidden">
                {/* Suite Preview Header */}
                <div className="relative h-44 w-full bg-neutral-100">
                  <Image
                    src={suiteImage}
                    alt={rawRoomName}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/35" />
                  <div className="absolute bottom-3 left-4 text-white">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-brand-600 block">
                      Selected Accommodation
                    </span>
                    <h3 className="text-lg font-bold">
                      {rawRoomName}
                    </h3>
                  </div>
                </div>

                {/* Stay Dates & Capacity */}
                <div className="p-6 space-y-5">
                  <div className="bg-neutral-50 rounded-2xl p-4 border border-neutral-200/80 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-neutral-400 font-bold uppercase block">Check-in</span>
                        <span className="font-bold text-neutral-900">{checkIn}</span>
                        {hotel && <span className="text-[10px] text-neutral-500 block">From {hotel.checkInTime}</span>}
                      </div>
                      <div className="w-px h-8 bg-neutral-200" />
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-neutral-400 font-bold uppercase block">Check-out</span>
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
                      <span>Occupancy:</span>
                      <span className="font-semibold text-neutral-900">
                        {adults} Adults {children > 0 ? `• ${children} Children` : ""}
                      </span>
                    </div>
                  </div>

                  {/* Financial Itemized Ledger */}
                  <div className="space-y-2.5 text-xs text-neutral-600">
                    <div className="flex justify-between">
                      <span>
                        Suite Rate (${basePricePerNight} × {nights} nights)
                      </span>
                      <span className="font-semibold text-neutral-900">${grandTotal}</span>
                    </div>

                    <div className="flex justify-between text-neutral-600">
                      <span>Taxes & Fees</span>
                      <span className="text-neutral-700 font-semibold">{hotel ? (hotel.taxPricingMode === "INCLUDED" ? "Included" : "Calculated before payment") : ""}</span>
                    </div>

                    <div className="border-t border-neutral-200 pt-3 flex justify-between items-baseline font-bold text-neutral-900 text-sm">
                      <span>Estimated total</span>
                      <span className="text-2xl text-brand-600 font-bold">
                        ${grandTotal}
                      </span>
                    </div>
                  </div>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 bg-brand-600 hover:bg-brand-700 active:scale-95 disabled:opacity-60 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center space-x-2 group cursor-pointer"
                  >
                    <span>{isSubmitting ? "Securing Reservation..." : "Continue to Payment"}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>

                  {/* Cancellation policy (admin Settings) */}
                  {hotel?.cancellationPolicy && (
                    <div className="pt-2 border-t border-neutral-100 text-[11px] text-neutral-600 flex items-start gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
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

export default function BookingCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center p-8 text-xs text-neutral-500">
          Loading reservation checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
