import React from "react";
import { Button } from "@/components/ui/button";

export default function AdminAmenitiesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Amenities Catalog</h1>
          <p className="text-xs text-slate-500 mt-1">Manage features available across hotel rooms</p>
        </div>
        <Button size="sm">+ Add Amenity</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {["High-Speed WiFi", "Ocean View Balcony", "Air Conditioning", "Private Plunge Pool", "Mini Bar", "Complimentary Breakfast"].map((amenity, i) => (
          <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center shadow-sm">
            <span className="text-sm font-medium text-slate-800">{amenity}</span>
            <button className="text-xs text-rose-500 hover:underline">Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}
