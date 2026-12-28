import React from "react";
import { db } from "@/lib/db/client";
import { PhysicalRoomsManagement } from "@/features/admin/rooms/physical-rooms-management";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Physical Room Inventory | HotellBos PMS",
  description: "Manage physical hotel rooms, floor plans, and housekeeping status.",
};

export default async function AdminRoomsPage() {
  let rooms: any[] = [];
  let roomTypes: any[] = [];
  let amenities: { id: string; name: string; category: string | null }[] = [];

  try {
    [rooms, roomTypes, amenities] = await Promise.all([
      db.room.findMany({
        include: {
          roomType: true,
          images: { orderBy: { displayOrder: "asc" } },
          roomAmenities: { select: { amenityId: true } },
        },
        orderBy: [{ floor: "asc" }, { roomNumber: "asc" }],
      }),
      db.roomType.findMany({ orderBy: { name: "asc" } }),
      db.amenity.findMany({
        select: { id: true, name: true, category: true },
        orderBy: [{ category: "asc" }, { name: "asc" }],
      }),
    ]);
  } catch (error) {
    console.error("Error fetching rooms in AdminRoomsPage:", error);
  }

  // Convert Decimals to numbers/strings for serializability across Server/Client boundary
  const serializedRooms = rooms.map((room) => ({
    id: room.id,
    roomNumber: room.roomNumber,
    floor: room.floor,
    status: room.status,
    customPrice: room.customPrice ? Number(room.customPrice) : null,
    sizeSqM: room.sizeSqM ?? null,
    amenityIds: room.roomAmenities.map((ra: any) => ra.amenityId),
    roomTypeId: room.roomTypeId,
    roomType: {
      id: room.roomType.id,
      name: room.roomType.name,
      slug: room.roomType.slug,
      basePrice: Number(room.roomType.basePrice),
      bedType: room.roomType.bedType,
      maxAdults: room.roomType.maxAdults,
    },
    images: room.images.map((img: any) => ({
      id: img.id,
      imageUrl: img.imageUrl,
      altText: img.altText,
      isFeatured: img.isFeatured,
    })),
  }));

  const serializedRoomTypes = roomTypes.map((rt) => ({
    id: rt.id,
    name: rt.name,
    slug: rt.slug,
    basePrice: Number(rt.basePrice),
    bedType: rt.bedType,
    maxAdults: rt.maxAdults,
  }));

  return (
    <PhysicalRoomsManagement
      initialRooms={serializedRooms}
      initialRoomTypes={serializedRoomTypes}
      initialAmenities={amenities}
    />
  );
}
