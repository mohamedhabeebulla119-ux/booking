"use client";

import React from "react";
import {
  Wifi,
  UtensilsCrossed,
  Waves,
  Car,
  Clock,
  Wind,
  Check,
} from "lucide-react";
import { hotelFacilitiesData, HotelFacility } from "@/data/hotel.data";

export const HotelFacilitiesSection: React.FC = () => {
  const getIcon = (iconName: HotelFacility["iconName"]) => {
    switch (iconName) {
      case "Wifi":
        return <Wifi className="w-6 h-6" />;
      case "UtensilsCrossed":
        return <UtensilsCrossed className="w-6 h-6" />;
      case "Waves":
        return <Waves className="w-6 h-6" />;
      case "Car":
        return <Car className="w-6 h-6" />;
      case "Clock":
        return <Clock className="w-6 h-6" />;
      case "Wind":
        return <Wind className="w-6 h-6" />;
      default:
        return <Check className="w-6 h-6" />;
    }
  };

  return (
    <section id="facilities" className="py-20 bg-white border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center space-x-2 text-brand-600 font-bold text-xs uppercase tracking-wide mb-3">
            <Check className="w-3.5 h-3.5" />
            <span>Resort Amenities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 tracking-tight">
            Hotel Facilities & Comforts
          </h2>
          <p className="mt-3 text-sm sm:text-base text-neutral-500 leading-relaxed">
            Every facility is thoughtfully tailored to provide uninterrupted relaxation,
            effortless convenience, and genuine coastal rejuvenation.
          </p>
        </div>

        {/* 6 Facilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {hotelFacilitiesData.map((item) => (
            <div
              key={item.id}
              className="group p-7 rounded-2xl bg-white border border-neutral-200 hover:border-brand-600/50 hover:bg-white hover:shadow-md transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Icon Container */}
                <div className="w-13 h-13 w-12 h-12 rounded-2xl bg-white border border-neutral-200 group-hover:border-brand-600/30 flex items-center justify-center text-brand-600 shadow-sm mb-5 group-hover:scale-105 transition-all duration-300">
                  {getIcon(item.iconName)}
                </div>

                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-lg sm:text-xl font-bold text-neutral-900 group-hover:text-brand-600 transition-colors">
                    {item.name}
                  </h3>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-brand-600 bg-brand-600/10 px-2.5 py-0.5 rounded-full">
                    {item.tagline}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed mt-2.5">
                  {item.description}
                </p>
              </div>

              {/* Bottom Feature Highlight */}
              <div className="mt-6 pt-4 border-t border-neutral-200/60 flex items-center text-[11px] font-semibold text-neutral-500">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-600 mr-2" />
                <span>{item.highlight}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
