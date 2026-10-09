import React from "react";
import Link from "next/link";
import { RoomEntity } from "@/types/entities/room.entity";
import { formatCurrency } from "@/utils/currency";

export const RoomCard: React.FC<{ room: RoomEntity }> = ({ room }) => {
  const price = room.customPrice || room.roomType?.basePrice || 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="h-48 bg-slate-100 relative flex items-center justify-center text-slate-400">
        <span>Room Photo</span>
      </div>
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-slate-900">
            {room.roomType?.name || `Room ${room.roomNumber}`}
          </h3>
          <span className="text-sm font-bold text-sky-600">
            {formatCurrency(price)} / night
          </span>
        </div>
        <p className="text-sm text-slate-500 mb-4 line-clamp-2">
          {room.roomType?.description || "Comfortable luxury hotel room with modern amenities."}
        </p>
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
          <span>Max Guests: {room.roomType?.maxAdults || 2} Adults</span>
          <Link
            href={`/rooms/${room.roomType?.slug || room.id}`}
            className="text-sky-600 font-medium hover:underline"
          >
            View Details →
          </Link>
        </div>
      </div>
    </div>
  );
};
