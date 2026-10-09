import React from "react";
import { Card } from "@/components/ui/card";

export default function AdminReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
        <p className="text-xs text-slate-500 mt-1">Occupancy rates, revenue forecasts, and booking trends</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-semibold text-slate-800 mb-2">Monthly Revenue Breakdown</h3>
          <div className="h-48 bg-slate-50 rounded flex items-center justify-center text-xs text-slate-400">
            Revenue Chart Placeholder (LKR)
          </div>
        </Card>
        <Card>
          <h3 className="font-semibold text-slate-800 mb-2">Room Type Occupancy</h3>
          <div className="h-48 bg-slate-50 rounded flex items-center justify-center text-xs text-slate-400">
            Occupancy Comparison Chart Placeholder
          </div>
        </Card>
      </div>
    </div>
  );
}
