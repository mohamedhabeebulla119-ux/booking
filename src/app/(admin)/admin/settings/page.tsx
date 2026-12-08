import React from "react";
import { getHotelSettings } from "@/config/hotel-settings";
import { HotelSettingsManagement } from "@/features/admin/settings/hotel-settings-management";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hotel Policies & Tax Settings | HotellBos PMS",
  description: "Configure VAT, service charge percentages, check-in windows, and hotel branding.",
};

export default function AdminSettingsPage() {
  const settings = getHotelSettings();

  return <HotelSettingsManagement initialSettings={settings} />;
}
