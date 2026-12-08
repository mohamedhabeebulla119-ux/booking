"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Users,
  BedDouble,
  Search,
  AlertCircle,
  Plus,
  Minus,
  Check,
} from "lucide-react";

export const RoomSearchForm: React.FC = () => {
  const router = useRouter();

  // Helper to format Date to YYYY-MM-DD
  const formatDate = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const todayObj = new Date();
  const tomorrowObj = new Date();
  tomorrowObj.setDate(todayObj.getDate() + 2);

  const todayStr = formatDate(todayObj);
  const defaultCheckIn = formatDate(new Date(Date.now() + 24 * 60 * 60 * 1000)); // tomorrow
  const defaultCheckOut = formatDate(new Date(Date.now() + 4 * 24 * 60 * 1000)); // 3 nights later

  // Form states
  const [checkIn, setCheckIn] = useState<string>(defaultCheckIn);
  const [checkOut, setCheckOut] = useState<string>(defaultCheckOut);
  const [adults, setAdults] = useState<number>(2);
  const [childrenCount, setChildrenCount] = useState<number>(0);
  const [rooms, setRooms] = useState<number>(1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Compute minimum checkout date based on check-in
  const getMinCheckOut = () => {
    if (!checkIn) return todayStr;
    const nextDay = new Date(checkIn);
    nextDay.setDate(nextDay.getDate() + 1);
    return formatDate(nextDay);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // 1. Validate Check-in date
    if (!checkIn) {
      setErrorMessage("Please select a check-in date.");
      return;
    }
    if (checkIn < todayStr) {
      setErrorMessage("Check-in date cannot be in the past.");
      return;
    }

    // 2. Validate Check-out date
    if (!checkOut) {
      setErrorMessage("Please select a check-out date.");
      return;
    }
    if (checkOut <= checkIn) {
      setErrorMessage("Check-out date must be strictly after the check-in date.");
      return;
    }

    // 3. Validate Adults
    if (adults < 1) {
      setErrorMessage("At least 1 adult guest is required.");
      return;
    }

    // 4. Validate Rooms
    if (rooms < 1) {
      setErrorMessage("At least 1 room must be selected.");
      return;
    }

    // Success -> Navigate to /rooms with search parameters
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      adults: adults.toString(),
      children: childrenCount.toString(),
      rooms: rooms.toString(),
    });

    router.push(`/rooms?${params.toString()}`);
  };

  return (
    <section id="booking-search" className="relative z-30 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 mb-16">
      <div className="bg-white rounded-2xl shadow-sm border border-neutral-200 p-6 sm:p-8 transition-all">
        {/* Panel Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-white gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wide text-brand-600 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" /> Book Direct & Save
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-neutral-900">
              Find Your Ideal Room or Suite
            </h2>
          </div>
          <div className="text-xs text-neutral-500 font-medium">
            Best rate guarantee • Complimentary Wi-Fi & Breakfast
          </div>
        </div>

        {/* Validation Error Message Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center space-x-3 text-red-800 text-xs font-semibold animate-in fade-in duration-200">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
            <div className="flex-1">
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-red-500 hover:text-red-800 font-bold px-2 py-0.5 rounded text-xs"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Booking Form Grid */}
        <form onSubmit={handleSearch}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* 1. Check-In Date */}
            <div className="flex flex-col space-y-1.5">
              <label htmlFor="check-in-date" className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-brand-600" />
                <span>Check-In Date</span>
              </label>
              <div className="relative">
                <input
                  id="check-in-date"
                  type="date"
                  value={checkIn}
                  min={todayStr}
                  onChange={(e) => {
                    const newCheckIn = e.target.value;
                    setCheckIn(newCheckIn);
                    setErrorMessage(null);
                    // Adjust checkout if new check-in is >= checkout
                    if (checkOut && newCheckIn >= checkOut) {
                      const d = new Date(newCheckIn);
                      d.setDate(d.getDate() + 1);
                      setCheckOut(formatDate(d));
                    }
                  }}
                  className="w-full px-3.5 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 bg-white text-xs font-semibold text-neutral-900 outline-none transition-all cursor-pointer"
                  required
                />
              </div>
            </div>

            {/* 2. Check-Out Date */}
            <div className="flex flex-col space-y-1.5">
              <label htmlFor="check-out-date" className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-brand-600" />
                <span>Check-Out Date</span>
              </label>
              <div className="relative">
                <input
                  id="check-out-date"
                  type="date"
                  value={checkOut}
                  min={getMinCheckOut()}
                  onChange={(e) => {
                    setCheckOut(e.target.value);
                    setErrorMessage(null);
                  }}
                  className="w-full px-3.5 py-3 rounded-xl border border-neutral-200 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 bg-white text-xs font-semibold text-neutral-900 outline-none transition-all cursor-pointer"
                  required
                />
              </div>
            </div>

            {/* 3. Adults */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center space-x-1.5">
                <Users className="w-3.5 h-3.5 text-brand-600" />
                <span>Adults (18+)</span>
              </label>
              <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => setAdults((prev) => Math.max(1, prev - 1))}
                  disabled={adults <= 1}
                  className="w-7 h-7 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 hover:border-brand-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  aria-label="Decrease adult count"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-xs font-bold text-neutral-900">{adults} {adults === 1 ? "Adult" : "Adults"}</span>
                <button
                  type="button"
                  onClick={() => setAdults((prev) => Math.min(8, prev + 1))}
                  className="w-7 h-7 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 hover:border-brand-600 transition"
                  aria-label="Increase adult count"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* 4. Children */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center space-x-1.5">
                <Users className="w-3.5 h-3.5 text-brand-600" />
                <span>Children (0-17)</span>
              </label>
              <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => setChildrenCount((prev) => Math.max(0, prev - 1))}
                  disabled={childrenCount <= 0}
                  className="w-7 h-7 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 hover:border-brand-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  aria-label="Decrease child count"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-xs font-bold text-neutral-900">{childrenCount} {childrenCount === 1 ? "Child" : "Children"}</span>
                <button
                  type="button"
                  onClick={() => setChildrenCount((prev) => Math.min(6, prev + 1))}
                  className="w-7 h-7 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 hover:border-brand-600 transition"
                  aria-label="Increase child count"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* 5. Rooms & Submit */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center space-x-1.5">
                <BedDouble className="w-3.5 h-3.5 text-brand-600" />
                <span>Rooms</span>
              </label>
              <div className="flex items-center justify-between px-3 py-2 rounded-xl border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => setRooms((prev) => Math.max(1, prev - 1))}
                  disabled={rooms <= 1}
                  className="w-7 h-7 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 hover:border-brand-600 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  aria-label="Decrease room count"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="text-xs font-bold text-neutral-900">{rooms} {rooms === 1 ? "Room" : "Rooms"}</span>
                <button
                  type="button"
                  onClick={() => setRooms((prev) => Math.min(5, prev + 1))}
                  className="w-7 h-7 rounded-lg bg-white border border-neutral-200 flex items-center justify-center text-neutral-700 hover:border-brand-600 transition"
                  aria-label="Increase room count"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          {/* Submit Button Row */}
          <div className="mt-6 pt-4 border-t border-white flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[11px] text-neutral-400 italic">
              * Note: Sample live search values are forwarded to room view for preview demonstration.
            </p>

            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-neutral-900 hover:bg-brand-600 active:scale-95 text-white text-xs font-bold uppercase tracking-wide shadow-md hover:shadow-md transition-all duration-200 flex items-center justify-center space-x-2 shrink-0"
            >
              <Search className="w-4 h-4 text-brand-200" />
              <span>Search Available Rooms</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
