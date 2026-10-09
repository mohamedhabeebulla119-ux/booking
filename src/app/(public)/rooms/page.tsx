import React from "react";
import { RoomFilterSidebar } from "@/features/rooms/components/room-filter-sidebar";

export default function RoomsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Explore Rooms & Suites</h1>
        <p className="text-slate-500 text-sm mt-1">Discover luxury suites, sea view rooms, and boutique villas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <RoomFilterSidebar />
        </aside>

        <section className="lg:col-span-3">
          <div className="flex justify-between items-center mb-4 text-sm text-slate-600">
            <span>Showing available rooms</span>
            <select className="border border-slate-300 rounded px-2 py-1 text-xs bg-white">
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
              <option>Recommended</option>
            </select>
          </div>

          <div className="p-8 text-center bg-white border border-slate-200 rounded-xl text-slate-500 text-sm">
            Room listing data connected to Service Layer will be populated here.
          </div>
        </section>
      </div>
    </div>
  );
}
