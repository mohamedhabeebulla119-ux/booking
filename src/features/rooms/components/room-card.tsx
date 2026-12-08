import React from "react";
import { isoDateFromToday } from "@/utils/date";
import Link from "next/link";
import Image from "next/image";
import { RoomEntity } from "@/types/entities/room.entity";
import { formatCurrency } from "@/utils/currency";

export interface RoomCardProps {
  room: RoomEntity;
  checkIn?: string;
  checkOut?: string;
  nights?: number;
  adults?: number;
}

export const RoomCard: React.FC<RoomCardProps> = ({
  room,
  checkIn = isoDateFromToday(1),
  checkOut = isoDateFromToday(3),
  nights = 8,
  adults = 2,
}) => {
  const price = Number(room.customPrice || room.roomType?.basePrice || 150);
  const totalPrice = price * nights;
  const roomName = room.roomType?.name || `Room ${room.roomNumber}`;
  const roomSlug = room.roomType?.slug || room.id;

  const imageSrc =
    room.images && room.images.length > 0
      ? room.images[0].imageUrl
      : room.floor === 2
      ? "/images/hotel-hero-2.jpg"
      : "/images/hotel-hero.jpg";

  const checkoutUrl = `/booking/checkout?room=${roomSlug}&roomName=${encodeURIComponent(
    roomName
  )}&checkIn=${checkIn}&checkOut=${checkOut}&nights=${nights}&adults=${adults}&total=${totalPrice}&pricePerNight=${price}`;

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group">
      <div className="h-52 relative w-full overflow-hidden bg-neutral-100">
        <Link href={`/rooms/${roomSlug}?checkIn=${checkIn}&checkOut=${checkOut}`}>
          <Image
            src={imageSrc}
            alt={roomName}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        <div className="absolute top-3 left-3 bg-brand-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow">
          Room {room.roomNumber}
        </div>
        <div className="absolute bottom-3 right-3 bg-white/95 px-2.5 py-1 rounded-lg text-neutral-900 shadow text-xs font-bold">
          {formatCurrency(price)} <span className="text-[10px] text-neutral-500 font-normal">/ night</span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1 justify-between">
        <div>
          <div className="flex justify-between items-start mb-1.5">
            <Link
              href={`/rooms/${roomSlug}?checkIn=${checkIn}&checkOut=${checkOut}`}
              className="font-bold text-base text-neutral-900 hover:text-brand-600 transition-colors"
            >
              {roomName}
            </Link>
          </div>
          <p className="text-xs text-neutral-500 mb-3 line-clamp-2 leading-relaxed">
            {room.roomType?.description || "Experience comfortable luxury accommodation with modern coastal amenities."}
          </p>

          {/* Nights total calculation indicator */}
          <div className="mb-3 text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg inline-block border border-emerald-100">
            Total for {nights} nights: <span className="font-bold">{formatCurrency(totalPrice)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-neutral-100 text-xs text-neutral-500">
          <span>Max Guests: {room.roomType?.maxAdults || adults} Adults</span>
          <Link
            href={checkoutUrl}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm"
          >
            Reserve →
          </Link>
        </div>
      </div>
    </div>
  );
};

