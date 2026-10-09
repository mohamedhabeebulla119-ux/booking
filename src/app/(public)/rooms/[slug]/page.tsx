import React from "react";
import Link from "next/link";

export default function RoomDetailPage({ params }: { params: { slug: string } }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-4">
        <Link href="/rooms" className="text-xs text-sky-600 font-medium hover:underline">
          ← Back to all rooms
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: gallery & details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="h-80 bg-slate-200 rounded-2xl flex items-center justify-center text-slate-400 font-medium">
            Room Image Gallery Placeholder
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 capitalize">
              {params.slug.replace(/-/g, " ")}
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Spacious and elegantly decorated room featuring balcony with Indian Ocean view, air conditioning, and plush bedding.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-3">Room Amenities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm text-slate-600">
              <div>✓ High-speed WiFi</div>
              <div>✓ Air Conditioning</div>
              <div>✓ Ocean Balcony</div>
              <div>✓ Mini Bar</div>
              <div>✓ En-suite Bathroom</div>
              <div>✓ Flat-screen TV</div>
            </div>
          </div>
        </div>

        {/* Right column: booking / availability widget */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm sticky top-24 space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Check Availability</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Check-in</label>
              <input type="date" className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Check-out</label>
              <input type="date" className="w-full border border-slate-300 rounded-lg p-2 text-sm" />
            </div>
            <Link
              href="/booking/checkout"
              className="block w-full py-3 bg-sky-600 text-white text-center font-medium rounded-lg text-sm hover:bg-sky-700 transition-colors"
            >
              Reserve Room
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
