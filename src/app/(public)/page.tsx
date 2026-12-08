"use client";

import React from "react";
import { TiffanyHeader } from "@/components/home/tiffany-header";
import { TiffanyHero } from "@/components/home/tiffany-hero";

export default function CustomerHomePage() {
  return (
    <main className="min-h-screen bg-white">
      {/* 1. Transparent Luxury Top Navigation Bar */}
      <TiffanyHeader />

      {/* 2. Standalone Tiffany Luxury Hero & Integrated Floating Search Bar */}
      <TiffanyHero />
    </main>
  );
}
