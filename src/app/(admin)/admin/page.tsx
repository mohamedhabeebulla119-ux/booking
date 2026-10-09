import React from "react";
import { StatsOverviewCards } from "@/features/admin/components/stats-overview-cards";
import { Card } from "@/components/ui/card";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-xs text-slate-500 mt-1">HotelBoss Sri Lanka Management</p>
      </div>

      <StatsOverviewCards />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="font-semibold text-slate-800 mb-4">Recent Bookings</h3>
          <p className="text-xs text-slate-500">Live booking feed connected to BookingService.</p>
        </Card>
        <Card>
          <h3 className="font-semibold text-slate-800 mb-4">Room Occupancy Heatmap</h3>
          <p className="text-xs text-slate-500">Occupancy statistics by floor and room type.</p>
        </Card>
      </div>
    </div>
  );
}
