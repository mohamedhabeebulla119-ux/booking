import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function BookingDetailPage({ params }: { params: { bookingId: string } }) {
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/bookings" className="text-xs text-sky-600 hover:underline">
        ← Back to bookings
      </Link>
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Booking {params.bookingId}</h1>
          <p className="text-xs text-slate-500 mt-1">Booked on Oct 05, 2026</p>
        </div>
        <Badge variant="success">Confirmed</Badge>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <h2 className="font-semibold text-slate-800">Reservation Details</h2>
        <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
          <div><strong>Room:</strong> Deluxe Ocean Suite</div>
          <div><strong>Nights:</strong> 3 Nights</div>
          <div><strong>Check-in:</strong> Nov 10, 2026 (14:00)</div>
          <div><strong>Check-out:</strong> Nov 13, 2026 (11:00)</div>
          <div><strong>Guests:</strong> 2 Adults</div>
          <div><strong>Total Paid:</strong> Rs. 139,177.50</div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="danger" size="sm">
          Cancel Reservation
        </Button>
      </div>
    </div>
  );
}
