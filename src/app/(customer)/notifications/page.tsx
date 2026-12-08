import React from "react";
import { Card } from "@/components/ui/card";

export default function CustomerNotificationsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Notifications</h1>
        <p className="text-xs text-neutral-500 mt-1">Updates on your reservations and special offers</p>
      </div>

      <div className="space-y-3">
        <Card className="flex items-start justify-between">
          <div>
            <h4 className="font-semibold text-sm text-neutral-800">Booking Confirmed (LK-BK-2026-0842)</h4>
            <p className="text-xs text-neutral-500 mt-1">Your reservation for Deluxe Ocean Suite is confirmed for Nov 10, 2026.</p>
          </div>
          <span className="text-xs text-neutral-400">Today</span>
        </Card>
      </div>
    </div>
  );
}
