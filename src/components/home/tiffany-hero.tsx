"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Calendar as CalendarIcon, User, ChevronDown } from "lucide-react";
import { siteConfig } from "@/config/site.config";

export const TiffanyHero: React.FC = () => {
  const router = useRouter();

  // Helper date formatters (YYYY-MM-DD)
  const today = new Date();
  const defaultCheckIn = new Date(today);
  defaultCheckIn.setDate(today.getDate() + 1);
  const defaultCheckOut = new Date(today);
  defaultCheckOut.setDate(today.getDate() + 3);

  const formatDate = (date: Date) => date.toISOString().split("T")[0];

  const [checkIn, setCheckIn] = useState(formatDate(defaultCheckIn));
  const [checkOut, setCheckOut] = useState(formatDate(defaultCheckOut));
  const [rooms, setRooms] = useState("1");
  const [adults, setAdults] = useState("1");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (rooms) params.set("rooms", rooms);
    if (adults) params.set("adults", adults);

    router.push(`/rooms?${params.toString()}`);
  };

  return (
    <section className="relative min-h-screen w-full flex flex-col justify-between overflow-hidden bg-neutral-900">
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
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-44 sm:pt-48 md:pt-56 pb-20 flex-1 flex flex-col justify-center">
        <div className="max-w-2xl space-y-6">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1]">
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
      <div className="relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-xl p-4 sm:p-5 border border-neutral-200 flex flex-col lg:flex-row items-stretch lg:items-center gap-3 text-neutral-800"
        >
          {/* Hotel Location (single property) */}
          <div className="flex-1 min-w-[200px] border-b lg:border-b-0 lg:border-r border-neutral-200 pb-3 lg:pb-0 lg:pr-4">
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
          <div className="w-full lg:w-44 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-3 lg:pb-0 lg:px-3">
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Check-in
            </label>
            <div className="flex items-center space-x-2">
              <CalendarIcon className="w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="date"
                value={checkIn}
                min={formatDate(today)}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold text-neutral-900 focus:outline-none bg-transparent cursor-pointer"
              />
            </div>
          </div>

          {/* Check-out Date Picker */}
          <div className="w-full lg:w-44 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-3 lg:pb-0 lg:px-3">
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Check-out
            </label>
            <div className="flex items-center space-x-2">
              <CalendarIcon className="w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="date"
                value={checkOut}
                min={checkIn || formatDate(today)}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold text-neutral-900 focus:outline-none bg-transparent cursor-pointer"
              />
            </div>
          </div>

          {/* Rooms Selector */}
          <div className="w-full lg:w-28 border-b lg:border-b-0 lg:border-r border-neutral-200 pb-3 lg:pb-0 lg:px-3">
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1">
              Rooms
            </label>
            <div className="relative">
              <select
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold text-neutral-900 focus:outline-none bg-transparent appearance-none cursor-pointer pr-5"
              >
                {[1, 2, 3, 4, 5].map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Adults Selector */}
          <div className="w-full lg:w-32 pb-3 lg:pb-0 lg:px-3">
            <label className="block text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-1 flex items-center gap-1">
              <User className="w-3 h-3 text-neutral-400" />
              <span>Adults</span>
            </label>
            <div className="relative">
              <select
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
                className="w-full text-xs sm:text-sm font-semibold text-neutral-900 focus:outline-none bg-transparent appearance-none cursor-pointer pr-5"
              >
                {[1, 2, 3, 4, 6, 8].map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Teal Search Submit Button */}
          <button
            type="submit"
            className="w-full lg:w-auto px-8 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-95 text-white font-bold text-sm tracking-wide shadow-sm transition-all shrink-0 flex items-center justify-center space-x-2"
          >
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* 4. Minimal Refined Bottom Status Bar (No Endless Scroll) */}
      <div className="relative z-10 border-t border-white/10 bg-black/40 py-3 text-center text-xs text-white/60">
        <p className="tracking-wider">
          {siteConfig.name} {siteConfig.location.city} • {siteConfig.domain}
        </p>
      </div>
    </section>
  );
};
