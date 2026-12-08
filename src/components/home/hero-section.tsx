"use client";

import React from "react";
import Image from "next/image";
import {
  ArrowRight,
  Compass,
  MapPin,
  Check,
} from "lucide-react";
import { hotelInfo } from "@/data/hotel.data";

export const HeroSection: React.FC = () => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="top" className="relative w-full min-h-[580px] sm:min-h-[640px] lg:min-h-[720px] flex items-center justify-center overflow-hidden">
      {/* 1. Full-width Hotel Photography Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=2000&q=85"
          alt="The Grand Luminary Hotel exterior and serene coastal grounds"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-105 animate-in fade-in zoom-in-95 duration-1000"
        />
        {/* Dark Luxury Vignette Overlay for Crisp Readability */}
        <div className="absolute inset-0 bg-brand-600" />
      </div>

      {/* 2. Content Container */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center">
        {/* Subtle Top Badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-brand-200 mb-6 shadow-sm">
          <Check className="w-3.5 h-3.5 text-brand-600" />
          <span className="text-[11px] sm:text-xs uppercase tracking-wide font-bold">
            Boutique Luxury Hotel & Suites
          </span>
        </div>

        {/* Strong Primary Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white max-w-4xl leading-[1.1] drop-shadow-sm">
          Your Perfect Stay <br className="hidden sm:inline" />
          <span className="italic font-normal text-brand-200">Begins Here</span>
        </h1>

        {/* Supporting Text about comfort, hospitality, and memorable experiences */}
        <p className="mt-6 text-sm sm:text-base lg:text-lg text-white/90 max-w-2xl font-normal leading-relaxed drop-shadow">
          Immerse yourself in understated luxury, authentic coastal hospitality,
          and tranquil architectural comfort crafted to make every stay truly unforgettable.
        </p>

        {/* Action CTAs */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
          {/* Primary CTA: Explore Rooms */}
          <button
            onClick={() => scrollTo("rooms")}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-xs font-bold uppercase tracking-wide shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center space-x-2.5"
          >
            <span>Explore Rooms</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Secondary CTA: Discover Our Hotel */}
          <button
            onClick={() => scrollTo("about")}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/30 hover:border-white/60 text-xs font-bold uppercase tracking-wide transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <Compass className="w-4 h-4 text-brand-200" />
            <span>Discover Our Hotel</span>
          </button>
        </div>

        {/* Quick Highlights Strip */}
        <div className="mt-12 pt-8 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-6 text-white/80 text-xs font-medium">
          <div className="flex items-center justify-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
            <span>Complimentary Artisan Breakfast</span>
          </div>
          <div className="flex items-center justify-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
            <span>Oceanfront Heated Infinity Pool</span>
          </div>
          <div className="hidden sm:flex items-center justify-center space-x-2 col-span-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
            <span>Flexible Arrival & Departure</span>
          </div>
        </div>
      </div>
    </section>
  );
};
