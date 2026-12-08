"use client";

import { useEffect, useState } from "react";

/** Guest-facing hotel details from admin Settings (see /api/v1/settings/public). */
export interface HotelInfo {
  hotelName: string;
  address: string;
  contactPhone: string;
  contactEmail: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  cancellationHours: number;
  minStayNights: number;
  maxStayNights: number;
  taxPricingMode: "INCLUDED" | "EXCLUDED";
  facilities: string[];
}

let cache: HotelInfo | null = null;
let inflight: Promise<HotelInfo | null> | null = null;

function load(): Promise<HotelInfo | null> {
  if (cache) return Promise.resolve(cache);
  if (!inflight) {
    inflight = fetch("/api/v1/settings/public")
      .then((r) => r.json())
      .then((j) => (cache = j?.data ?? null))
      .catch(() => null)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

/** Returns null until loaded — callers render nothing instead of guessing defaults. */
export function useHotelInfo(): HotelInfo | null {
  const [info, setInfo] = useState<HotelInfo | null>(cache);
  useEffect(() => {
    let alive = true;
    load().then((v) => alive && setInfo(v));
    return () => {
      alive = false;
    };
  }, []);
  return info;
}
