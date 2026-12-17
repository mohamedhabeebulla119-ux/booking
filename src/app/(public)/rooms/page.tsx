import React from "react";
import { TiffanyRoomsCatalog } from "@/features/rooms/components/tiffany-rooms-catalog";
import { getPublicRoomTypes } from "@/features/rooms/server/public-rooms";
import { isoDateFromToday } from "@/utils/date";
import { getHotelSettings } from "@/config/hotel-settings";

export const dynamic = "force-dynamic";

export default async function RoomsPage({
  searchParams: query,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await query;
  const checkIn = (searchParams?.checkIn as string) || isoDateFromToday(1);
  const checkOut = (searchParams?.checkOut as string) || isoDateFromToday(3);
  const adults = searchParams?.adults ? Number(searchParams.adults) : undefined;
  const rooms = searchParams?.rooms ? Number(searchParams.rooms) : undefined;
  const search = (searchParams?.search as string) || undefined;

  const roomTypes = await getPublicRoomTypes(checkIn, checkOut);

  return (
    <main>
      <TiffanyRoomsCatalog
        rooms={roomTypes}
        taxPricingMode={getHotelSettings().taxPricingMode}
        initialCheckIn={checkIn}
        initialCheckOut={checkOut}
        initialAdults={adults}
        initialRooms={rooms}
        initialSearch={search}
      />
    </main>
  );
}
