"use client";

import React from "react";
import {
  Calendar,
  ArrowUp,
  ArrowRight,
  Check,
} from "lucide-react";

export const CtaBannerSection: React.FC = () => {
  const scrollToSearch = () => {
    const el = document.getElementById("booking-search");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="py-20 bg-white border-t border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl bg-neutral-900 p-8 sm:p-14 lg:p-16 text-white overflow-hidden shadow-sm border border-neutral-800">
          {/* Subtle Background Glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600/15 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-brand-200 text-xs font-bold uppercase tracking-wide">
                <Check className="w-3.5 h-3.5 text-brand-600" />
                <span>Begin Your Journey</span>
              </div>

              {/* Exact Required Message */}
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
                Ready to Plan Your Stay?
              </h2>

              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-normal">
                Reserve your serene coastal getaway today. Enjoy guaranteed best rates,
                complimentary artisan breakfast, flexible arrival times, and dedicated concierge hospitality.
              </p>

              {/* Trust Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-neutral-400 font-medium">
                <div className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                  <span>Free Cancellation Policy</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                  <span>No Booking Fees</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                  <span>Instant Confirmation</span>
                </div>
              </div>
            </div>

            {/* Exact Required "Find Your Room" Button */}
            <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={scrollToSearch}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-xs font-bold uppercase tracking-wide shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center space-x-2.5"
              >
                <Calendar className="w-4 h-4" />
                <span>Find Your Room</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
