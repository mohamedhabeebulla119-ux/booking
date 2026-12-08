import { NextResponse } from "next/server";
import { db } from "@/lib/db/client";

const LUXURY_PRESET_AMENITIES = [
  { name: "High-Speed WiFi (WiFi 6)", icon: "Wifi", category: "Technology" },
  { name: "Ocean View Private Balcony", icon: "Waves", category: "Outdoor" },
  { name: "Marble Rain Shower", icon: "Bath", category: "Bathroom" },
  { name: "Private Plunge Pool", icon: "Sun", category: "Outdoor" },
  { name: "Individually Controlled AC", icon: "Wind", category: "Room" },
  { name: "Nespresso Coffee Machine", icon: "Coffee", category: "Dining" },
  { name: "Fully Stocked Mini Bar", icon: "Utensils", category: "Dining" },
  { name: "65-inch 4K Smart OLED TV", icon: "Tv", category: "Technology" },
  { name: "Plush Terry Bathrobes & Slippers", icon: "Sparkles", category: "Bathroom" },
  { name: "In-Room Electronic Laptop Safe", icon: "Shield", category: "Room" },
  { name: "24/7 Dedicated Butler Service", icon: "Heart", category: "Services" },
  { name: "Egyptian Cotton 600-Thread Linens", icon: "Sparkles", category: "Room" },
];

export async function POST() {
  try {
    let createdCount = 0;

    for (const item of LUXURY_PRESET_AMENITIES) {
      const existing = await db.amenity.findUnique({
        where: { name: item.name },
      });

      if (!existing) {
        await db.amenity.create({
          data: item,
        });
        createdCount++;
      }
    }

    const allAmenities = await db.amenity.findMany({
      include: {
        _count: {
          select: { roomAmenities: true },
        },
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({
      success: true,
      message: `${createdCount} standard luxury presets added to catalog!`,
      data: allAmenities,
    });
  } catch (error: any) {
    console.error("Error seeding preset amenities:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to seed amenities" },
      { status: 500 }
    );
  }
}
