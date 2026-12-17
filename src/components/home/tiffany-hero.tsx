"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Calendar as CalendarIcon, User } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export const TiffanyHero: React.FC = () => {
  const router = useRouter();
  const [searching, startSearch] = React.useTransition();

  // Helper date formatters (YYYY-MM-DD)
  const today = new Date();
  const defaultCheckIn = new Date(today);
  defaultCheckIn.setDate(today.getDate() + 1);
  const defaultCheckOut = new Date(today);
  defaultCheckOut.setDate(today.getDate() + 3);

  const formatDate = (date: Date) => date.toISOString().split("T")[0];

  const [checkIn, setCheckIn] = useState(formatDate(defaultCheckIn));
  const [checkOut, setCheckOut] = useState(formatDate(defaultCheckOut));
  function nextDay(value: string) {
    const day = new Date(value + "T00:00:00Z");
    day.setUTCDate(day.getUTCDate() + 1);
    return formatDate(day);
  }

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (searching) return;
    const params = new URLSearchParams();
    new FormData(event.currentTarget).forEach((value, key) => params.set(key, String(value)));
    startSearch(() => router.push("/rooms?" + params.toString()));
  };

  return (
    <section className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-hidden bg-neutral-900">
      {/* 1. Grand Neoclassical Luxury Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/ocean-hero.webp"
          alt="Scuba diver photographing a sea turtle over a vibrant coral reef"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Flat tint so the white text stays readable */}
        <div className="absolute inset-0 bg-black/35 pointer-events-none" />
      </div>

      {/* 2. Middle Content Area (Left Aligned Editorial Hero) */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-[clamp(5.25rem,15dvh,12rem)] pb-[clamp(0.75rem,4dvh,4rem)] flex-1 flex flex-col justify-center">
        <div className="max-w-2xl space-y-[clamp(0.5rem,2.5dvh,1.5rem)]">
          <h1 className="text-[clamp(1.65rem,min(8vw,5dvh),3rem)] lg:text-[clamp(2.5rem,9dvh,4.5rem)] font-bold tracking-tight text-white leading-[1.1]">
            Stay by the sea
            <br />
            in {siteConfig.location.city}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-white max-w-xl leading-relaxed">
            Check prices and book your room directly with the hotel.
          </p>

          <div className="pt-2">
            <Link
              href="/rooms"
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm transition-colors"
            >
              <span>See rooms &amp; prices</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Floating Modern Booking / Search Bar (Anchored at Hero Base) */}
      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-[clamp(0.75rem,3dvh,3rem)]">
        <form
          action="/rooms" method="get" onSubmit={handleSearch}
          className="bg-white rounded-xl p-4 sm:p-5 border border-neutral-200 grid grid-cols-2 lg:flex lg:flex-row items-stretch lg:items-center gap-3 text-neutral-800"
        >
          {/* Hotel Location (single property) */}
          <div className="col-span-2 flex-1 min-w-0 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-3 lg:pb-0 lg:pr-4">
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Hotel
            </label>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
              <span className="w-full text-xs sm:text-sm font-semibold text-neutral-900 truncate">
                {siteConfig.name}, {siteConfig.location.city}
              </span>
            </div>
          </div>

          {/* Check-in Date Picker */}
          <div className="min-w-0 w-full lg:w-44 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-0 lg:px-3">
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Check-in
            </label>
            <div className="flex items-center space-x-2">
              <CalendarIcon className="hidden sm:block w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="date"
                name="checkIn" required value={checkIn}
                min={formatDate(today)}
                onChange={(e) => {
                  const date = e.target.value;
                  setCheckIn(date);
                  if (date && date >= checkOut) setCheckOut(nextDay(date));
                }}
                className="min-w-0 w-full min-h-11 lg:min-h-0 text-sm font-semibold text-neutral-900 focus:outline-none bg-transparent cursor-pointer"
              />
            </div>
          </div>

          {/* Check-out Date Picker */}
          <div className="min-w-0 w-full lg:w-44 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-0 lg:px-3">
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Check-out
            </label>
            <div className="flex items-center space-x-2">
              <CalendarIcon className="hidden sm:block w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="date"
                name="checkOut" required value={checkOut}
                min={nextDay(checkIn || formatDate(today))}
                onChange={(e) => setCheckOut(e.target.value)}
                className="min-w-0 w-full min-h-11 lg:min-h-0 text-sm font-semibold text-neutral-900 focus:outline-none bg-transparent cursor-pointer"
              />
            </div>
          </div>

          {/* Rooms count */}
          <div className="w-full lg:w-32 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-0 lg:px-3">
            <label htmlFor="search-rooms" className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Rooms
            </label>
            <input
              id="search-rooms"
              name="rooms"
              type="number"
              inputMode="numeric"
              min={1}
              max={5}
              step={1}
              required
              defaultValue="1"
              className="w-full [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none rounded border border-transparent bg-transparent px-1 min-h-11 lg:min-h-0 text-base font-semibold text-neutral-900 placeholder:text-neutral-500 focus:border-brand-600 focus:outline-none sm:text-sm"
            />
          </div>

          {/* Adults count */}
          <div className="w-full lg:w-32 pb-0 lg:px-3">
            <label htmlFor="search-adults" className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1 flex items-center gap-1">
              <User className="w-3 h-3 text-neutral-400" />
              <span>Adults</span>
            </label>
            <input
              id="search-adults"
              name="adults"
              type="number"
              inputMode="numeric"
              min={1}
              max={8}
              step={1}
              required
              defaultValue="1"
              className="w-full rounded border border-transparent bg-transparent px-1 min-h-11 lg:min-h-0 text-base font-semibold text-neutral-900 placeholder:text-neutral-500 focus:border-brand-600 focus:outline-none sm:text-sm"
            />
          </div>

          {/* Teal Search Submit Button */}
          <button
            type="submit" disabled={searching} aria-busy={searching}
            className="col-span-2 w-full lg:w-auto px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-95 text-white font-bold text-sm tracking-wide shadow-sm transition-all shrink-0 flex items-center justify-center space-x-2"
          >
            <span aria-live="polite">{searching ? "Searching..." : "Search"}</span>
          </button>
        </form>
      </div>

      {/* 4. Minimal Refined Bottom Status Bar (No Endless Scroll) */}
      <div className="relative z-10 border-t border-white/10 bg-black/40 py-1.5 lg:py-2 text-center text-xs text-white/60">
        <p className="tracking-wider">
          {siteConfig.name} {siteConfig.location.city} • {siteConfig.domain}
        </p>
      </div>
    </section>
  );
};
