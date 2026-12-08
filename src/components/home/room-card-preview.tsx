"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Users,
  BedDouble,
  Check,
  ArrowRight,
} from "lucide-react";
import { FeaturedRoom } from "@/data/hotel.data";

interface RoomCardPreviewProps {
  room: FeaturedRoom;
}

export const RoomCardPreview: React.FC<RoomCardPreviewProps> = ({ room }) => {
  return (
    <article className="group bg-white rounded-2xl overflow-hidden border border-neutral-200 hover:border-brand-600/50 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between">
      {/* 1. Consistent Image Container (16:10 aspect ratio) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
        <Image
          src={room.image}
          alt={room.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />

        {/* Badge */}
        {room.badge && (
          <div className="absolute top-4 left-4 z-10">
            <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm ${
              room.isPopular
                ? "bg-brand-600 text-white"
                : "bg-white/95 text-neutral-900 border border-neutral-200"
            }`}>
              {room.badge}
            </span>
          </div>
        )}

        {/* Category Pill */}
        <div className="absolute bottom-4 left-4 z-10">
          <span className="px-2.5 py-1 rounded-lg bg-black/60 text-white text-[10px] uppercase tracking-wide font-semibold">
            {room.category}
          </span>
        </div>
      </div>

      {/* 2. Room Information Body */}
      <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between space-y-6">
        <div className="space-y-4">
          {/* Title & Quick specs */}
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 group-hover:text-brand-600 transition-colors">
              {room.name}
            </h3>
            <p className="text-xs text-neutral-500 mt-2 line-clamp-2 leading-relaxed">
              {room.shortDescription}
            </p>
          </div>

          {/* Capacity and Bed Type Specs */}
          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white text-xs font-semibold text-neutral-700">
            <div className="inline-flex items-center space-x-1.5 bg-white px-2.5 py-1 rounded-lg border border-neutral-200">
              <Users className="w-3.5 h-3.5 text-brand-600" />
              <span>{room.capacity}</span>
            </div>
            <div className="inline-flex items-center space-x-1.5 bg-white px-2.5 py-1 rounded-lg border border-neutral-200">
              <BedDouble className="w-3.5 h-3.5 text-brand-600" />
              <span>{room.bedType}</span>
            </div>
          </div>

          {/* Key Amenities List */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Key In-Room Amenities:
            </span>
            <div className="grid grid-cols-2 gap-1 text-[11px] text-neutral-700">
              {room.amenities.slice(0, 4).map((amenity, idx) => (
                <div key={idx} className="flex items-center space-x-1.5">
                  <Check className="w-3 h-3 text-brand-600 shrink-0" />
                  <span className="truncate">{amenity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Pricing and View Details Action */}
        <div className="pt-4 border-t border-white flex items-center justify-between gap-3">
          {/* Price (Clearly marked as demo content) */}
          <div className="flex flex-col">
            <div className="flex items-baseline space-x-1">
              <span className="text-xs font-bold text-neutral-400">From</span>
              <span className="text-xl sm:text-2xl font-bold text-neutral-900">
                ${room.pricePerNight}
              </span>
              <span className="text-xs text-neutral-500 font-medium">/ night</span>
            </div>
            <span className="text-[10px] text-amber-700/80 font-semibold tracking-wide">
              • Demo starting rate
            </span>
          </div>

          {/* View Details Button navigating to /rooms/:id */}
          <Link
            href={`/rooms/${room.id}`}
            className="inline-flex items-center space-x-1.5 px-4 sm:px-5 py-2.5 rounded-full bg-neutral-900 hover:bg-brand-600 active:scale-95 text-white text-xs font-bold uppercase tracking-wider transition-all duration-200 shadow-sm"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};
