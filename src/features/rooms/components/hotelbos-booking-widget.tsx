"use client";

import React, { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/context/auth-context";
import { useHotelInfo } from "@/features/settings/use-hotel-info";
import {
  Calendar as CalendarIcon,
  User,
  ShieldCheck,
  ArrowRight,
  Lock,
  Clock,
  CheckCircle,
  Check,
} from "lucide-react";

interface HotelBosBookingWidgetProps {
  roomSlug: string;
  roomName: string;
  basePrice: number;
  /** Admin's cancellation policy text (Settings) */
  cancellationPolicy?: string;
  image?: string;
  maxAdults?: number;
  maxChildren?: number;
}

export const HotelBosBookingWidget: React.FC<HotelBosBookingWidgetProps> = ({
  image,
  maxAdults = 4,
  maxChildren = 3,
  roomSlug,
  roomName,
  basePrice,
  cancellationPolicy,
}) => {
  const router = useRouter();
  const hotel = useHotelInfo();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  // Helper date logic
  const today = new Date();
  const defaultIn = new Date(today);
  defaultIn.setDate(today.getDate() + 1);
  const defaultOut = new Date(today);
  defaultOut.setDate(today.getDate() + 4);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  const [checkIn, setCheckIn] = useState(
    searchParams.get("checkIn") || formatDate(defaultIn)
  );
  const [checkOut, setCheckOut] = useState(
    searchParams.get("checkOut") || formatDate(defaultOut)
  );
  const [adults, setAdults] = useState(String(Math.min(Number(searchParams.get("adults")) || 2, Math.max(1, maxAdults))));
  const [children, setChildren] = useState("0");

  // Calculate nights
  const calculateNights = () => {
    try {
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      const diff = Math.ceil(
        Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
      );
      return diff > 0 ? diff : 1;
    } catch {
      return 1;
    }
  };

  const nights = calculateNights();
  const totalAmount = basePrice * nights;

  const handleReserve = (e: React.FormEvent) => {
    e.preventDefault();

    const checkoutParams = new URLSearchParams({
      room: roomSlug,
      roomName,
      checkIn,
      checkOut,
      adults,
      children,
      nights: nights.toString(),
      total: totalAmount.toString(),
      subTotal: totalAmount.toString(),
      pricePerNight: basePrice.toString(),
      ...(image ? { image } : {}),
    });

    router.push(`/booking/checkout?${checkoutParams.toString()}`);
  };

  return (
    <div className="bg-white border border-neutral-200/90 rounded-2xl p-6 sm:p-7 shadow-sm sticky top-24 space-y-6 text-neutral-800">
      {/* 1. Pricing Header */}
      <div className="flex items-baseline justify-between border-b border-neutral-100 pb-5">
        <div>
          <span className="text-3xl font-bold text-neutral-900 tracking-tight">
            ${basePrice}
          </span>
          <span className="text-xs text-neutral-500 font-medium"> / night</span>
        </div>
      </div>


      {/* 3. Date & Guest Selection Form */}
      <form onSubmit={handleReserve} className="space-y-4">
        {/* Dates Range */}
        <div className="grid grid-cols-2 gap-3">
          <div className="border border-neutral-200 rounded-2xl p-3 bg-neutral-50/50 focus-within:border-brand-600 focus-within:bg-white transition">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1 flex items-center gap-1">
              <CalendarIcon className="w-3 h-3 text-brand-600" /> Check-in
            </label>
            <input
              type="date"
              value={checkIn}
              min={formatDate(today)}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full text-xs font-bold text-neutral-900 bg-transparent focus:outline-none cursor-pointer"
            />
          </div>

          <div className="border border-neutral-200 rounded-2xl p-3 bg-neutral-50/50 focus-within:border-brand-600 focus-within:bg-white transition">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1 flex items-center gap-1">
              <CalendarIcon className="w-3 h-3 text-brand-600" /> Check-out
            </label>
            <input
              type="date"
              value={checkOut}
              min={checkIn || formatDate(today)}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full text-xs font-bold text-neutral-900 bg-transparent focus:outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* Guest Selectors */}
        <div className="grid grid-cols-2 gap-3">
          <div className="border border-neutral-200 rounded-2xl p-3 bg-neutral-50/50">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1 flex items-center gap-1">
              <User className="w-3 h-3 text-neutral-400" /> Adults
            </label>
            <select
              value={adults}
              onChange={(e) => setAdults(e.target.value)}
              className="w-full text-xs font-bold text-neutral-900 bg-transparent focus:outline-none cursor-pointer"
            >
              {Array.from({ length: Math.max(1, maxAdults) }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? "Adult" : "Adults"}
                </option>
              ))}
            </select>
          </div>

          <div className="border border-neutral-200 rounded-2xl p-3 bg-neutral-50/50">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
              Children
            </label>
            <select
              value={children}
              onChange={(e) => setChildren(e.target.value)}
              className="w-full text-xs font-bold text-neutral-900 bg-transparent focus:outline-none cursor-pointer"
            >
              {Array.from({ length: Math.max(0, maxChildren) + 1 }, (_, i) => i).map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? "Child" : "Children"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Transparent Price Breakdown */}
        <div className="bg-neutral-50 rounded-2xl p-4 space-y-2 text-xs border border-neutral-200/70">
          <div className="flex justify-between text-neutral-600">
            <span>
              ${basePrice} × {nights} {nights === 1 ? "night" : "nights"}
            </span>
            <span className="font-semibold text-neutral-900">${totalAmount}</span>
          </div>

          <div className="flex justify-between text-neutral-600">
            <span>Taxes & Fees</span>
            <span className="text-neutral-700 font-semibold">{hotel ? (hotel.taxPricingMode === "INCLUDED" ? "Included" : "Added at confirmation") : ""}</span>
          </div>

          <div className="border-t border-neutral-200 pt-2.5 flex justify-between font-bold text-neutral-900 text-sm">
            <span>Total Payable</span>
            <span className="text-lg text-brand-600 font-bold">
              ${totalAmount}
            </span>
          </div>
        </div>

        {/* Primary CTA Button */}
        <button
          type="submit"
          className="w-full py-4 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition-all shadow-sm flex items-center justify-center space-x-2 group"
        >
          <span>Reserve this room</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </form>

      {/* Cancellation policy (from admin Settings) */}
      {cancellationPolicy && (
        <div className="pt-2 border-t border-neutral-100 text-[11px] text-neutral-600 flex items-start gap-1.5">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
          <span>{cancellationPolicy}</span>
        </div>
      )}
    </div>
  );
};
