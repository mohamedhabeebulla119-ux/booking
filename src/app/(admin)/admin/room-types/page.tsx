import React from "react";
import { db } from "@/lib/db/client";
import { RoomTypesManagement } from "@/features/admin/room-types/room-types-management";
import { getRoomTypeImages } from "@/data/room-type-images";

export const dynamic = "force-dynamic";

export default async function AdminRoomTypesPage() {
  let roomTypes: any[] = [];

  try {
    const data = await db.roomType.findMany({
      include: {
        rooms: true,
      },
      orderBy: { createdAt: "desc" },
    });
    const imageMap = getRoomTypeImages();
    roomTypes = data.map((rt) => ({
      ...rt,
      basePrice: Number(rt.basePrice),
      imageUrl: imageMap[rt.id] || "",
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
