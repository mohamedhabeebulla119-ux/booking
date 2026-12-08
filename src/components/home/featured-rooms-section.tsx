"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
} from "lucide-react";
import { featuredRoomsData } from "@/data/hotel.data";
import { RoomCardPreview } from "./room-card-preview";

export const FeaturedRoomsSection: React.FC = () => {
  return (
    <section id="rooms" className="py-20 bg-white border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-4">
          <div className="max-w-2xl">
            <div className="inline-flex items-center space-x-2 text-brand-600 font-bold text-xs uppercase tracking-wide mb-3">
              <Check className="w-3.5 h-3.5" />
              <span>Tailored Accommodations</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight">
              Featured Rooms & Suites
            </h2>
            <p className="mt-3 text-sm sm:text-base text-neutral-500 leading-relaxed">
              Every room is meticulously appointed with natural materials, artisanal textiles,
              whisper-quiet climate controls, and private outdoor access.
            </p>
          </div>

          <Link
            href="/rooms"
            className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wide text-brand-600 hover:text-brand-700 transition-colors py-1 group shrink-0"
          >
            <span>View All Accommodations</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 3 Room Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredRoomsData.map((room) => (
            <RoomCardPreview key={room.id} room={room} />
          ))}
        </div>

        {/* Quality Guarantee Note */}
        <div className="mt-12 text-center">
          <span className="inline-block px-4 py-2 rounded-full bg-white border border-neutral-200 text-xs text-neutral-500 font-medium shadow-sm">
            ✦ All rooms include daily housekeeping, evening turndown service, and high-speed Wi-Fi
          </span>
        </div>
      </div>
    </section>
  );
};
