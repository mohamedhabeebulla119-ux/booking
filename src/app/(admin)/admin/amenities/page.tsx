import React from "react";
import { db } from "@/lib/db/client";
import { AmenitiesManagement } from "@/features/admin/amenities/amenities-management";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Amenities Catalog | HotellBos PMS",
  description: "Configure luxury amenities, bathroom features, and outdoor facilities for HotellBos.",
};

export default async function AdminAmenitiesPage() {
  let amenities: any[] = [];

  try {
    amenities = await db.amenity.findMany({
      include: {
        _count: {
          select: { roomAmenities: true },
        },
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });
  } catch (error) {
    console.error("Error fetching amenities in AdminAmenitiesPage:", error);
  }

  const serializedAmenities = amenities.map((a) => ({
    id: a.id,
    name: a.name,
    icon: a.icon,
    category: a.category,
    _count: {
      roomAmenities: a._count?.roomAmenities || 0,
    },
  }));

  return <AmenitiesManagement initialAmenities={serializedAmenities} />;
}
