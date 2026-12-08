"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Check,
  ArrowRight,
  ShieldCheck,
  Heart,
  Info,
} from "lucide-react";
import { hotelInfo } from "@/data/hotel.data";

export const AboutHotelSection: React.FC = () => {
  const [showStoryModal, setShowStoryModal] = useState(false);

  const highlights = [
    "Locally inspired architecture reflecting coastal heritage",
    "Hand-selected organic linens and artisan furnishings",
    "Dedicated 24-hour guest concierge and customized itineraries",
    "Committed to eco-conscious practices and zero single-use plastics",
  ];

  return (
    <section id="about" className="py-20 bg-white border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* 1. Left Side: High-Quality Hotel Imagery */}
          <div className="lg:col-span-6 relative">
            <div className="relative h-[380px] sm:h-[480px] w-full rounded-2xl overflow-hidden shadow-sm border border-neutral-200">
              <Image
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80"
                alt="The Grand Luminary Hotel exterior architecture and lush grounds"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/35" />

              {/* Floating Stat Badge */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/95 border border-neutral-200 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wide text-brand-600 block">
                    Guest Satisfaction (Demo)
                  </span>
                  <span className="text-xl font-bold text-neutral-900">
                    {hotelInfo.ratingDemo}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-neutral-500 font-medium block">
                    Based on {hotelInfo.reviewCountDemo}+ verified reviews
                  </span>
                </div>
              </div>
            </div>

            {/* Decorative Corner Accent */}
            <div className="hidden sm:block absolute -top-4 -left-4 w-24 h-24 rounded-2xl border-2 border-brand-600/30 -z-10" />
          </div>

          {/* 2. Right Side: Introduction Content */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 text-brand-600 font-bold text-xs uppercase tracking-wide">
              <Check className="w-3.5 h-3.5" />
              <span>About Our Sanctuary</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight leading-tight">
              A Refined Retreat <br />
              <span className="italic font-normal text-brand-600">Crafted for Stillness</span>
            </h2>

            {/* Clearly Identified Placeholder Notice */}
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start space-x-2.5 text-xs text-amber-900">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <p>
                <strong className="font-semibold">[Demo Showcase]:</strong> Sample hotel profile, narrative, and architectural overview prepared for demonstration purposes. Real property details can be updated upon system integration.
              </p>
            </div>

            <p className="text-sm sm:text-base text-neutral-500 leading-relaxed">
              Founded on a vision of harmonious living, {hotelInfo.name} offers a tranquil refuge where modern design meets the calm rhythm of the coast. Every alcove, sunlit corridor, and private terrace is curated to evoke a profound sense of warmth and ease.
            </p>

            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
              Whether you are savoring morning espresso overlooking the gardens, unwinding at the heated infinity pool, or enjoying evening seafood beneath the stars, our team is devoted to making your visit seamless and memorable.
            </p>

            {/* Feature Checkpoints */}
            <div className="space-y-2.5 pt-2">
              {highlights.map((highlight, idx) => (
                <div key={idx} className="flex items-center space-x-3 text-xs sm:text-sm text-neutral-900 font-medium">
                  <div className="w-5 h-5 rounded-full bg-brand-600/15 flex items-center justify-center text-brand-600 shrink-0">
                    <Check className="w-3 h-3" />
                  </div>
                  <span>{highlight}</span>
                </div>
              ))}
            </div>

            {/* Learn More Button */}
            <div className="pt-4">
              <button
                type="button"
                onClick={() => setShowStoryModal(true)}
                className="inline-flex items-center space-x-2 px-7 py-3 rounded-full bg-neutral-900 hover:bg-brand-600 active:scale-95 text-white text-xs font-bold uppercase tracking-wide transition-all duration-200 shadow-md hover:shadow-md"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Story Modal */}
      {showStoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 border border-neutral-200 shadow-sm relative space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wide text-brand-600">
                  Our Philosophy
                </span>
                <h3 className="text-xl font-bold text-neutral-900">
                  The Story of {hotelInfo.name}
                </h3>
              </div>
              <button
                onClick={() => setShowStoryModal(false)}
                className="w-8 h-8 rounded-full bg-white hover:bg-neutral-200 flex items-center justify-center text-neutral-600 transition"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-neutral-500 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
              <p>
                Nestled on prime coastal grounds, {hotelInfo.name} was envisioned as an antidote to frantic everyday rhythms. Our philosophy centers on thoughtful simplicity: authentic materials, natural daylight, intuitive personal care, and peaceful acoustic design.
              </p>
              <p>
                From our kitchen partnerships with local organic growers to our energy-efficient climate systems, we prioritize both the comfort of our guests and the preservation of our surrounding coastal ecosystem.
              </p>
              <div className="p-3 bg-white rounded-xl border border-neutral-200 text-[11px] text-neutral-500">
                ✦ <strong>Demo Notice:</strong> This profile is an illustrative showcase. Real hotel history, awards, and certifications can be configured seamlessly in the content management settings.
              </div>
            </div>

            <div className="pt-3 border-t border-white flex justify-end">
              <button
                onClick={() => setShowStoryModal(false)}
                className="px-5 py-2.5 rounded-full bg-neutral-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-600 transition"
              >
                Close Story
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
