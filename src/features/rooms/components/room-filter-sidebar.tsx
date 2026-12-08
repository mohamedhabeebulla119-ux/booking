import React from "react";

export const RoomFilterSidebar: React.FC = () => {
  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-6">
      <h3 className="font-semibold text-base text-neutral-900 pb-3 border-b border-neutral-100">
        Filter Rooms
      </h3>
      <div>
        <label className="block text-xs font-semibold text-neutral-600 mb-2 uppercase">Price Range</label>
        <div className="flex gap-2">
          <input type="number" placeholder="Min (Rs)" className="w-1/2 px-2 py-1.5 border border-neutral-300 rounded text-xs" />
          <input type="number" placeholder="Max (Rs)" className="w-1/2 px-2 py-1.5 border border-neutral-300 rounded text-xs" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-neutral-600 mb-2 uppercase">Room Type</label>
        <div className="space-y-1.5 text-sm text-neutral-600">
          <label className="flex items-center gap-2"><input type="checkbox" /> Deluxe Ocean View</label>
          <label className="flex items-center gap-2"><input type="checkbox" /> Superior Villa</label>
          <label className="flex items-center gap-2"><input type="checkbox" /> Presidential Suite</label>
        </div>
      </div>
    </div>
  );
};
