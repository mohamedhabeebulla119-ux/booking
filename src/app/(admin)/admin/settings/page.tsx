import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function AdminSettingsPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hotel Settings</h1>
        <p className="text-xs text-slate-500 mt-1">General configurations, Sri Lanka tax rates, and hotel information</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <h3 className="font-semibold text-slate-800 text-sm border-b pb-2">Hotel Details</h3>
        <Input label="Hotel Name" defaultValue="HotelBoss" />
        <Input label="Contact Email" defaultValue="reservations@hotelboss.lk" />
        <Input label="Contact Phone" defaultValue="+94 34 227 5000" />

        <h3 className="font-semibold text-slate-800 text-sm border-b pb-2 pt-4">Taxes & Surcharges (%)</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input label="VAT (%)" defaultValue="18" />
          <Input label="SSCL (%)" defaultValue="2.5" />
          <Input label="Service Charge (%)" defaultValue="10" />
          <Input label="TDL (%)" defaultValue="1" />
        </div>

        <Button size="md">Save Hotel Settings</Button>
      </div>
    </div>
  );
}
