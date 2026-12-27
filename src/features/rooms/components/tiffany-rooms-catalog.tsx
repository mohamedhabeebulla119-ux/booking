"use client";

import React, { useMemo, useState } from "react";
import { RoomGallery } from "./room-gallery";
import Link from "next/link";
import { ArrowRight, Calendar as CalendarIcon, Search, SlidersHorizontal, Users } from "lucide-react";
import { isoDateFromToday } from "@/utils/date";
import { siteConfig } from "@/config/site.config";

/** One bookable room option — every field comes from what the admin entered. */
export interface RoomItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  basePrice: number;
  maxAdults: number;
  maxChildren: number;
  sizeSqM: number | null;
  bedType: string | null;
  image: string;
  galleryImages: string[];
  remainingCount: number;
  amenities: string[];
}

export interface TiffanyRoomsCatalogProps {
  rooms: RoomItem[];
  /** "INCLUDED" when prices already contain taxes (admin Settings) */
  taxPricingMode?: "INCLUDED" | "EXCLUDED";
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialRooms?: number;
  initialSearch?: string;
}

const money = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const TiffanyRoomsCatalog: React.FC<TiffanyRoomsCatalogProps> = ({
  rooms: allRooms,
  taxPricingMode = "INCLUDED",
  initialCheckIn,
  initialCheckOut,
  initialAdults = 1,
}) => {
  const checkIn = initialCheckIn || isoDateFromToday(1);
  const checkOut = initialCheckOut || isoDateFromToday(3);
  const adults = initialAdults;

  // Price range comes from the real room prices, never fixed numbers
  const prices = allRooms.map((r) => r.basePrice);
  const minPrice = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const maxPrice = prices.length ? Math.ceil(Math.max(...prices)) : 0;

  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(maxPrice);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"PRICE_ASC" | "PRICE_DESC" | "SIZE_DESC">("PRICE_ASC");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Filter options = the specifications the admin actually ticked on rooms
  const amenityOptions = useMemo(
    () => Array.from(new Set(allRooms.flatMap((r) => r.amenities))).sort((a, b) => a.localeCompare(b)),
    [allRooms]
  );

  const nights = useMemo(() => {
    const diff = Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86_400_000);
    return diff > 0 ? diff : 1;
  }, [checkIn, checkOut]);

  const filtersActive = maxPriceFilter < maxPrice || selectedAmenities.length > 0;
  const resetFilters = () => {
    setMaxPriceFilter(maxPrice);
    setSelectedAmenities([]);
  };
  const toggleAmenity = (a: string) =>
    setSelectedAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));

  const filteredRooms = useMemo(() => {
    const result = allRooms.filter(
      (room) =>
        room.remainingCount > 0 &&
        room.maxAdults >= adults &&
        room.basePrice <= maxPriceFilter &&
        selectedAmenities.every((a) => room.amenities.includes(a))
    );
    if (sortBy === "PRICE_ASC") result.sort((a, b) => a.basePrice - b.basePrice);
    if (sortBy === "PRICE_DESC") result.sort((a, b) => b.basePrice - a.basePrice);
    if (sortBy === "SIZE_DESC") result.sort((a, b) => (b.sizeSqM ?? 0) - (a.sizeSqM ?? 0));
    return result;
  }, [allRooms, adults, maxPriceFilter, selectedAmenities, sortBy]);

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-100">
        <h3 className="font-bold text-sm text-neutral-900 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-brand-600" />
          <span>Filters</span>
        </h3>
        {filtersActive && (
          <button onClick={resetFilters} className="text-[11px] font-bold text-brand-600 hover:underline">
            Reset
          </button>
        )}
      </div>

      {maxPrice > minPrice && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <label htmlFor="max-price" className="text-xs font-bold text-neutral-700">
              Max price per night
            </label>
            <span className="text-xs font-bold text-brand-600">{money(maxPriceFilter)}</span>
          </div>
          <input
            id="max-price"
            type="range"
            min={minPrice}
            max={maxPrice}
            step={1}
            value={maxPriceFilter}
            onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
            className="w-full accent-brand-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-neutral-500 mt-1">
            <span>{money(minPrice)}</span>
            <span>{money(maxPrice)}</span>
          </div>
        </div>
      )}

      {amenityOptions.length > 0 && (
        <div>
          <span className="block text-xs font-bold text-neutral-700 mb-2.5">Room must have</span>
          <div className="space-y-1.5 text-xs">
            {amenityOptions.map((a) => (
              <label
                key={a}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition ${
                  selectedAmenities.includes(a)
                    ? "bg-brand-50 border-brand-200 text-brand-800 font-semibold"
                    : "border-transparent hover:bg-neutral-50 text-neutral-700"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedAmenities.includes(a)}
                  onChange={() => toggleAmenity(a)}
                  className="accent-brand-600"
                />
                {a}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-warm-white text-neutral-800 pb-20">
      {/* Page header */}
      <section className="bg-white text-neutral-900 pt-10 pb-16 sm:pt-14 sm:pb-20 px-4 sm:px-6 lg:px-8 border-b border-brand-100">
        <div className="relative max-w-7xl mx-auto space-y-3 pl-6 sm:pl-8">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 flex w-2.5 overflow-hidden rounded-full sm:w-3.5">
            <span className="w-1/2 bg-brand-500" />
            <span className="w-1/2 bg-sunset" />
          </div>
          <span className="text-brand-600 font-bold text-xs uppercase tracking-wide block">
            {siteConfig.name} · {siteConfig.location.city}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">Rooms &amp; prices</h1>
          <p className="text-neutral-600 text-sm max-w-xl">Pick your dates, compare rooms and book directly with the hotel.</p>
        </div>
      </section>

      {/* Search summary */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="bg-white rounded-2xl shadow-md border border-brand-100 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-neutral-900 bg-brand-50 px-3.5 py-2 rounded-xl border border-brand-100">
              <CalendarIcon className="w-4 h-4 text-brand-600" />
              <span className="font-bold">
                <span className="whitespace-nowrap">{checkIn}</span> — <span className="whitespace-nowrap">{checkOut}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap px-2 py-0.5 rounded-full bg-brand-600 text-white text-[11px] font-bold">
                {nights} {nights === 1 ? "night" : "nights"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-neutral-700 bg-brand-50 px-3.5 py-2 rounded-xl border border-brand-100 font-semibold">
              <Users className="w-4 h-4 text-neutral-500" />
              <span>
                {adults} {adults === 1 ? "adult" : "adults"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {allRooms.length > 0 && (
              <button
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                className="lg:hidden flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-bold transition"
                aria-expanded={mobileFilterOpen}
              >
                <SlidersHorizontal className="w-4 h-4 text-brand-600" />
                <span>Filters</span>
              </button>
            )}
            <Link href="/" className="rounded-lg border border-brand-200 px-3.5 py-2 text-xs font-bold text-brand-700 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
              Change dates
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {allRooms.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center space-y-3">
            <h2 className="text-2xl font-bold text-neutral-800">No rooms available for these dates</h2>
            <p className="text-sm text-neutral-500 max-w-md mx-auto">
              Please try different dates, or contact the hotel directly.
            </p>
            <Link href="/" className="inline-block px-6 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold">
              Change dates
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
            {/* Filters: sidebar on desktop, toggled panel on mobile */}
            <aside
              className={`${mobileFilterOpen ? "block" : "hidden"} lg:block lg:col-span-1 bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm lg:sticky lg:top-24`}
            >
              {filterPanel}
            </aside>

            <main className="lg:col-span-3 space-y-6">
              <div className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <p className="font-semibold text-neutral-700">
                  <span className="font-bold text-brand-600">{filteredRooms.length}</span>{" "}
                  {filteredRooms.length === 1 ? "room" : "rooms"} available for{" "}
                  <span className="font-bold text-neutral-900">
                    {nights} {nights === 1 ? "night" : "nights"}
                  </span>
                </p>
                <label className="flex items-center gap-2">
                  <span className="text-neutral-500 font-medium">Sort by</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-neutral-800 focus:outline-none cursor-pointer"
                  >
                    <option value="PRICE_ASC">Price: low to high</option>
                    <option value="PRICE_DESC">Price: high to low</option>
                    <option value="SIZE_DESC">Room size: largest first</option>
                  </select>
                </label>
              </div>

              {filteredRooms.length > 0 ? (
                <div className="space-y-6">
                  {filteredRooms.map((room) => {
                    const totalPrice = room.basePrice * nights;
                    const checkoutUrl = `/booking/checkout?room=${room.slug}&roomName=${encodeURIComponent(
                      room.name
                    )}&checkIn=${checkIn}&checkOut=${checkOut}&nights=${nights}&adults=${adults}&total=${totalPrice}&pricePerNight=${room.basePrice}&image=${encodeURIComponent(room.image)}`;

                    return (
                      <article
                        key={room.id}
                        className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm hover:border-brand-200 hover:shadow-md transition-[border-color,box-shadow] grid grid-cols-1 md:grid-cols-12"
                      >
                        <div className="md:col-span-5 relative h-64 md:h-full min-h-[240px] bg-neutral-100">
                          <RoomGallery compact photos={room.galleryImages} cover={room.image} name={room.name} />
                        </div>

                        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <h2 className="text-xl sm:text-2xl font-bold text-neutral-900">{room.name}</h2>
                              {room.remainingCount <= 2 && (
                                <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full shrink-0">
                                  Only {room.remainingCount} left
                                </span>
                              )}
                            </div>

                            {room.tagline && <p className="text-sm text-neutral-600 leading-relaxed">{room.tagline}</p>}

                            {/* Key details — only fields the admin filled in */}
                            <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-700">
                              {room.sizeSqM ? (
                                <span className="bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-200">{room.sizeSqM} m²</span>
                              ) : null}
                              {room.bedType ? (
                                <span className="bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-200">{room.bedType}</span>
                              ) : null}
                              <span className="bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-200">
                                Up to {room.maxAdults} {room.maxAdults === 1 ? "adult" : "adults"}
                              </span>
                            </div>

                            {/* Specifications ticked by the admin */}
                            {room.amenities.length > 0 && (
                              <ul className="flex flex-wrap gap-1.5" aria-label="Room specifications">
                                {room.amenities.map((amenity) => (
                                  <li key={amenity} className="text-[11px] text-brand-800 bg-brand-50 px-2.5 py-0.5 rounded-md">
                                    {amenity}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>

                          <div className="pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-bold text-neutral-900">{money(room.basePrice)}</span>
                                <span className="text-xs text-neutral-500 font-medium">/ night</span>
                              </div>
                              <p className="text-[11px] text-neutral-600 font-semibold mt-0.5">
                                {money(totalPrice)} for {nights} {nights === 1 ? "night" : "nights"}
                                <span className="font-normal text-neutral-500">
                                  {taxPricingMode === "INCLUDED" ? " · taxes included" : " · plus taxes"}
                                </span>
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <Link
                                href={`/rooms/${room.slug}?checkIn=${checkIn}&checkOut=${checkOut}&adults=${adults}`}
                                className="px-4 py-2.5 rounded-xl border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-bold transition"
                              >
                                Details
                              </Link>
                              <Link
                                href={checkoutUrl}
                                className="px-3 sm:px-6 min-h-11 justify-center max-sm:flex-1 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                              >
                                <span>Select room</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-neutral-100 text-neutral-500 flex items-center justify-center mx-auto">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-neutral-800">No rooms match your filters</h3>
                  <p className="text-sm text-neutral-500 max-w-md mx-auto">
                    Try a higher price limit or fewer required features
                    {adults > 1 ? `, or check whether rooms fit ${adults} adults` : ""}.
                  </p>
                  <button onClick={resetFilters} className="px-6 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold">
                    Clear filters
                  </button>
                </div>
              )}
            </main>
          </div>
        )}
      </div>
    </div>
  );
};
