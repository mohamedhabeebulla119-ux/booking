"use client";

import React, { useState } from "react";
import {
  Settings,
  Percent,
  Receipt,
  Clock,
  Building,
  ShieldCheck,
  CheckCircle2,
  Save,
  DollarSign,
  AlertCircle,
  HelpCircle,
  Globe,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Check,
} from "lucide-react";
import { HotelSettings } from "@/config/hotel-settings";

interface HotelSettingsManagementProps {
  initialSettings: HotelSettings;
}

export const HotelSettingsManagement: React.FC<HotelSettingsManagementProps> = ({
  initialSettings,
}) => {
  const [settings, setSettings] = useState<HotelSettings>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (key: keyof HotelSettings, value: any) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
    setSaveSuccess(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save settings");
      }

      setSettings(data.data);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 5000);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred");
    } finally {
      setIsSaving(false);
    }
  };

  // Real-time calculation demo for sample 2 nights at $250/night ($500 base)
  const sampleBase = 500;
  const sampleNights = 2;
  const scAmount = settings.enableServiceCharge
    ? (sampleBase * Number(settings.serviceChargePercentage || 0)) / 100
    : 0;
  const vatAmount = settings.enableVat
    ? ((sampleBase + scAmount) * Number(settings.vatPercentage || 0)) / 100
    : 0;
  const cityTaxTotal = settings.enableCityTax
    ? Number(settings.cityTaxAmount || 0) * sampleNights
    : 0;

  const sampleTotal =
    settings.taxPricingMode === "EXCLUDED"
      ? sampleBase + scAmount + vatAmount + cityTaxTotal
      : sampleBase;

  return (
    <div className="space-y-6 text-neutral-800 max-w-7xl mx-auto pb-16">
      {/* 1. Page Header & Save Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Hotel Settings & Tax Policies
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
              ADMIN PAGE 4
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Configure VAT, service charge percentages, check-in windows, and luxury property branding.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl shadow transition inline-flex items-center space-x-2 self-start sm:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? "Saving Settings..." : "SAVE HOTEL SETTINGS"}</span>
        </button>
      </div>

      {/* 2. Success & Error Alerts */}
      {saveSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center space-x-2 animate-fadeIn shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-medium">
            Hotel settings, tax rules, and policies have been updated successfully!
          </span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-xl flex items-center space-x-2 animate-fadeIn shadow-sm">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 3. Main Form Grid */}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT TWO COLUMNS: Taxes & Policies */}
        <div className="lg:col-span-2 space-y-6">
          {/* SECTION A: Tax & Surcharge Control (Direct User Request) */}
          <div className="bg-white rounded-2xl border border-neutral-200/90 p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center space-x-3 pb-3 border-b border-neutral-100">
              <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">
                  Taxes, VAT & Service Charges
                </h3>
                <p className="text-xs text-neutral-500">
                  Enable or disable taxes. Rates are applied exactly as configured here.
                </p>
              </div>
            </div>

            {/* Pricing Mode Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700">
                Tax Display & Pricing Mode
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleChange("taxPricingMode", "INCLUDED")}
                  className={`p-3.5 rounded-xl border text-left transition flex items-start space-x-3 ${
                    settings.taxPricingMode === "INCLUDED"
                      ? "border-brand-500 bg-brand-50/50 ring-1 ring-brand-500"
                      : "border-neutral-200 hover:border-neutral-300 bg-neutral-50/50"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 ${
                      settings.taxPricingMode === "INCLUDED"
                        ? "border-brand-600 bg-brand-600"
                        : "border-neutral-400"
                    }`}
                  >
                    {settings.taxPricingMode === "INCLUDED" && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-900">
                      Taxes Included in Rate (All-Inclusive)
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Guest pays the exact advertised room price. No extra surprises at checkout.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleChange("taxPricingMode", "EXCLUDED")}
                  className={`p-3.5 rounded-xl border text-left transition flex items-start space-x-3 ${
                    settings.taxPricingMode === "EXCLUDED"
                      ? "border-brand-500 bg-brand-50/50 ring-1 ring-brand-500"
                      : "border-neutral-200 hover:border-neutral-300 bg-neutral-50/50"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 ${
                      settings.taxPricingMode === "EXCLUDED"
                        ? "border-brand-600 bg-brand-600"
                        : "border-neutral-400"
                    }`}
                  >
                    {settings.taxPricingMode === "EXCLUDED" && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-neutral-900">
                      Itemized Surcharges (Added at Checkout)
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Base price + VAT + Service Charge calculated and added separately.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Individual Tax Controls */}
            <div className="space-y-4 pt-2">
              {/* 1. Value Added Tax (VAT) */}
              <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-neutral-900">
                      Value Added Tax (VAT)
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-400">
                      (Govt Tax)
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500">
                    Apply statutory VAT on guest reservations.
                  </p>
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-auto">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.enableVat}
                      onChange={(e) => handleChange("enableVat", e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                  </label>

                  <div className="relative w-28">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="50"
                      disabled={!settings.enableVat}
                      value={settings.vatPercentage}
                      onChange={(e) =>
                        handleChange("vatPercentage", parseFloat(e.target.value) || 0)
                      }
                      className="w-full pl-3 pr-8 py-1.5 text-xs font-mono font-bold bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-brand-500 disabled:opacity-40 disabled:bg-neutral-100"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400">
                      %
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Hotel Service Charge */}
              <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-neutral-900">
                      Hotel Service Charge
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-400">
                      (Staff Gratuity / Service)
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500">
                    Internal hotel surcharge distributed to property staff.
                  </p>
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-auto">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.enableServiceCharge}
                      onChange={(e) =>
                        handleChange("enableServiceCharge", e.target.checked)
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                  </label>

                  <div className="relative w-28">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="50"
                      disabled={!settings.enableServiceCharge}
                      value={settings.serviceChargePercentage}
                      onChange={(e) =>
                        handleChange(
                          "serviceChargePercentage",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full pl-3 pr-8 py-1.5 text-xs font-mono font-bold bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-brand-500 disabled:opacity-40 disabled:bg-neutral-100"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400">
                      %
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. City / Tourism Levy */}
              <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-neutral-900">
                      City / Tourism Surcharge
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-400">
                      (Flat Fee Per Night)
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500">
                    Fixed municipal charge per room night (e.g. $5.00/night).
                  </p>
                </div>

                <div className="flex items-center space-x-3 self-end sm:self-auto">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.enableCityTax}
                      onChange={(e) => handleChange("enableCityTax", e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-600"></div>
                  </label>

                  <div className="relative w-28">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400">
                      $
                    </span>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      disabled={!settings.enableCityTax}
                      value={settings.cityTaxAmount}
                      onChange={(e) =>
                        handleChange("cityTaxAmount", parseFloat(e.target.value) || 0)
                      }
                      className="w-full pl-7 pr-3 py-1.5 text-xs font-mono font-bold bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-brand-500 disabled:opacity-40 disabled:bg-neutral-100"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION B: Stay Windows & Cancellation Policies */}
          <div className="bg-white rounded-2xl border border-neutral-200/90 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3 pb-3 border-b border-neutral-100">
              <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-neutral-900">
                  Stay Policies & Operational Windows
                </h3>
                <p className="text-xs text-neutral-500">
                  Daily check-in / check-out schedules and cancellation thresholds.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Standard Check-in Time
                </label>
                <input
                  type="time"
                  value={settings.checkInTime}
                  onChange={(e) => handleChange("checkInTime", e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Standard Check-out Time
                </label>
                <input
                  type="time"
                  value={settings.checkOutTime}
                  onChange={(e) => handleChange("checkOutTime", e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Minimum Stay (Nights)
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={settings.minStayNights}
                  onChange={(e) =>
                    handleChange("minStayNights", parseInt(e.target.value) || 1)
                  }
                  className="w-full px-3.5 py-2 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Maximum Stay (Nights)
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={settings.maxStayNights}
                  onChange={(e) =>
                    handleChange("maxStayNights", parseInt(e.target.value) || 30)
                  }
                  className="w-full px-3.5 py-2 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Free Cancellation Window (Hours)
                </label>
                <input
                  type="number"
                  min="0"
                  step="12"
                  value={settings.cancellationHours}
                  onChange={(e) =>
                    handleChange("cancellationHours", parseInt(e.target.value) || 0)
                  }
                  className="w-full px-3.5 py-2 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Guest-Facing Cancellation Policy Notice
              </label>
              <textarea
                rows={2}
                value={settings.cancellationPolicy}
                onChange={(e) => handleChange("cancellationPolicy", e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Hotel Facilities (for all guests)
              </label>
              <textarea
                rows={4}
                value={(settings.facilities || []).join("\n")}
                onChange={(e) => handleChange("facilities", e.target.value.split("\n"))}
                placeholder={"One per line, e.g.\nSwimming pool\nRestaurant\nFree parking"}
                className="w-full px-3.5 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:border-brand-500"
              />
              <p className="text-[11px] text-neutral-500 mt-1">
                Shown on every room page. Leave empty to hide the section.
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Simulator & Hotel Identity */}
        <div className="space-y-6">
          {/* 1. Live Tax Simulator Box */}
          <div className="bg-brand-50 text-neutral-900 rounded-2xl p-5 sm:p-6 border border-brand-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-brand-100">
              <div className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-brand-700" />
                <h4 className="text-sm font-bold tracking-wide">
                  Live Guest Invoice Simulator
                </h4>
              </div>
              <span className="text-[10px] font-mono text-brand-700 bg-white px-2 py-0.5 rounded border border-brand-200">
                2 Nights @ $250
              </span>
            </div>

            <p className="text-[11px] text-neutral-600">
              Here is how a standard $500 reservation will calculate for a guest in real time based on your current tax toggles:
            </p>

            <div className="space-y-2 text-xs pt-1 font-mono">
              <div className="flex justify-between text-neutral-600">
                <span>Room Rate Subtotal:</span>
                <span className="font-bold text-neutral-900">${sampleBase.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-neutral-600">
                <span>
                  Service Charge (
                  {settings.enableServiceCharge ? `${settings.serviceChargePercentage}%` : "Off"}
                  ):
                </span>
                <span
                  className={
                    settings.enableServiceCharge ? "text-amber-700 font-bold" : "text-neutral-500"
                  }
                >
                  {settings.enableServiceCharge
                    ? settings.taxPricingMode === "EXCLUDED"
                      ? `+$${scAmount.toFixed(2)}`
                      : "Included"
                    : "$0.00"}
                </span>
              </div>

              <div className="flex justify-between text-neutral-600">
                <span>
                  VAT ({settings.enableVat ? `${settings.vatPercentage}%` : "Off"}):
                </span>
                <span
                  className={
                    settings.enableVat ? "text-amber-700 font-bold" : "text-neutral-500"
                  }
                >
                  {settings.enableVat
                    ? settings.taxPricingMode === "EXCLUDED"
                      ? `+$${vatAmount.toFixed(2)}`
                      : `Included ($${vatAmount.toFixed(2)})`
                    : "$0.00"}
                </span>
              </div>

              {settings.enableCityTax && (
                <div className="flex justify-between text-neutral-600">
                  <span>City Tax ($5/nt):</span>
                  <span className="text-amber-700 font-bold">
                    +${cityTaxTotal.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="pt-3 border-t border-brand-100 flex justify-between items-center text-sm">
                <span className="font-bold text-neutral-900">Total Charge:</span>
                <span className="text-lg font-bold text-brand-700">
                  ${sampleTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <span className="inline-block text-[10px] text-brand-700 bg-white px-2.5 py-1 rounded-lg border border-brand-200">
                Mode: {settings.taxPricingMode === "INCLUDED" ? "✓ All-Inclusive Rate" : "+ Added at Checkout"}
              </span>
            </div>
          </div>

          {/* 2. Hotel Property Identity */}
          <div className="bg-white rounded-2xl border border-neutral-200/90 p-5 shadow-sm space-y-4">
            <div className="flex items-center space-x-2.5 pb-3 border-b border-neutral-100">
              <Building className="w-4 h-4 text-brand-600" />
              <h4 className="text-sm font-bold text-neutral-900">
                Property Branding
              </h4>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                  Hotel Name
                </label>
                <input
                  type="text"
                  value={settings.hotelName}
                  onChange={(e) => handleChange("hotelName", e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:bg-white focus:outline-none focus:border-brand-500 font-bold text-neutral-900"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                  Official Domain
                </label>
                <div className="relative">
                  <Globe className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={settings.domain}
                    onChange={(e) => handleChange("domain", e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-lg focus:bg-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                  Contact Email
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => handleChange("contactEmail", e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-lg focus:bg-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={settings.contactPhone}
                    onChange={(e) => handleChange("contactPhone", e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs font-mono bg-neutral-50 border border-neutral-200 rounded-lg focus:bg-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                  Property Address
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={settings.address}
                    onChange={(e) => handleChange("address", e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:bg-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-neutral-600 mb-1">
                  Operating Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) => handleChange("currency", e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-200 rounded-lg focus:bg-white focus:outline-none focus:border-brand-500 font-bold"
                >
                  <option value="USD">USD ($) - US Dollar</option>
                  <option value="EUR">EUR (€) - Euro</option>
                  <option value="GBP">GBP (£) - British Pound</option>
                  <option value="LKR">LKR (Rs) - Sri Lankan Rupee</option>
                  <option value="AED">AED (د.إ) - UAE Dirham</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
