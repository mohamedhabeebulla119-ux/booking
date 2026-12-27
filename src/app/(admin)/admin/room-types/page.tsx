import React from "react";
import { db } from "@/lib/db/client";
import { roomTypePhotoRooms } from "@/lib/room-photos";
import { RoomTypesManagement, type RoomTypeData } from "@/features/admin/room-types/room-types-management";

export const dynamic = "force-dynamic";

export default async function AdminRoomTypesPage() {
  let roomTypes: RoomTypeData[] = [];

  try {
    const data = await db.roomType.findMany({
      include: roomTypePhotoRooms,
      orderBy: { createdAt: "desc" },
    });
    roomTypes = data.map((rt) => ({
      ...rt,
      basePrice: Number(rt.basePrice),
      imageUrl: rt.imageUrl || "",
      createdAt: rt.createdAt.toISOString(),
      updatedAt: rt.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error("Failed to load room types from database:", error);
  }

  return (
    <main>
      <RoomTypesManagement initialRoomTypes={roomTypes} />
    </main>
  );
}
