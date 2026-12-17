import fs from "fs";
import path from "path";
import { siteConfig } from "./site.config";

export interface HotelSettings {
  hotelName: string;
  tagline: string;
  domain: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  mapPin?: string;
  currency: string;

  // Taxes & Surcharges (Admin specified)
  enableVat: boolean;
  vatPercentage: number;
  enableServiceCharge: boolean;
  serviceChargePercentage: number;
  enableCityTax: boolean;
  cityTaxAmount: number;
  taxPricingMode: "INCLUDED" | "EXCLUDED";

  // Policies
  checkInTime: string;
  checkOutTime: string;
  minStayNights: number;
  maxStayNights: number;
  cancellationPolicy: string;
  cancellationHours: number;

  /** Shared hotel facilities shown on room pages (e.g. "Swimming pool"). Empty = section hidden. */
  facilities: string[];
}

export const GUEST_CANCELLATION_HOURS = 24;
const guestCancellationPolicy = {
  cancellationHours: GUEST_CANCELLATION_HOURS,
  cancellationPolicy: "You can cancel online within 24 hours of booking, before check-in.",
};

export const DEFAULT_HOTEL_SETTINGS: HotelSettings = {
  hotelName: siteConfig.name.toUpperCase(),
  tagline: "Luxury Beachfront Hotel & Resort",
  domain: siteConfig.domain,
  contactEmail: siteConfig.contact.email,
  contactPhone: siteConfig.contact.phone,
  address: siteConfig.location.address,
  mapPin: [siteConfig.location.coordinates.latitude, siteConfig.location.coordinates.longitude].join(","),
  currency: "USD",

  // By default: taxes are NOT forced or hardcoded! Admin controls them.
  enableVat: false,
  vatPercentage: 0,
  enableServiceCharge: false,
  serviceChargePercentage: 0,
  enableCityTax: false,
  cityTaxAmount: 0,
  taxPricingMode: "INCLUDED",

  // Policies
  checkInTime: siteConfig.checkInTime,
  checkOutTime: siteConfig.checkOutTime,
  minStayNights: 1,
  maxStayNights: 30,
  ...guestCancellationPolicy,

  facilities: [],
};

const SETTINGS_FILE_PATH = path.join(process.cwd(), "src", "data", "saved-settings.json");

// In-memory cache
let inMemorySettings: HotelSettings = { ...DEFAULT_HOTEL_SETTINGS };

export function getHotelSettings(): HotelSettings {
  try {
    if (fs.existsSync(SETTINGS_FILE_PATH)) {
      const data = fs.readFileSync(SETTINGS_FILE_PATH, "utf-8");
      return { ...DEFAULT_HOTEL_SETTINGS, ...JSON.parse(data), ...guestCancellationPolicy };
    }
  } catch (err) {
    console.error("Error reading saved-settings.json, using default:", err);
  }
  return inMemorySettings;
}

export function saveHotelSettings(newSettings: Partial<HotelSettings>): HotelSettings {
  try {
    const current = getHotelSettings();
    const updated = { ...current, ...newSettings, ...guestCancellationPolicy };
    const dir = path.dirname(SETTINGS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(SETTINGS_FILE_PATH, JSON.stringify(updated, null, 2), "utf-8");
    inMemorySettings = updated;
    return updated;
  } catch (err) {
    console.error("Error saving settings to file:", err);
    inMemorySettings = { ...inMemorySettings, ...newSettings, ...guestCancellationPolicy };
    return inMemorySettings;
  }
}
