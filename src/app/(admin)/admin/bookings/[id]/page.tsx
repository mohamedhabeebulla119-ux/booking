import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function AdminBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/admin/bookings" className="text-xs text-brand-600 hover:underline">
        ← Back to All Bookings
      </Link>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-neutral-900">Manage Booking {(await params).id}</h1>
        <Badge variant="success">Confirmed</Badge>
      </div>

      <div className="grid grid-cols-2 gap-6 bg-white p-6 rounded-xl border border-neutral-200">
        <div>
          <h3 className="font-semibold text-neutral-800 mb-2">Guest Information</h3>
          <p className="text-sm text-neutral-600"><strong>Name:</strong> John Doe</p>
          <p className="text-sm text-neutral-600"><strong>Email:</strong> john.doe@example.com</p>
          <p className="text-sm text-neutral-600"><strong>Phone:</strong> +94 77 123 4567</p>
        </div>
        <div>
          <h3 className="font-semibold text-neutral-800 mb-2">Stay Details</h3>
          <p className="text-sm text-neutral-600"><strong>Room:</strong> 101 (Deluxe Ocean Suite)</p>
          <p className="text-sm text-neutral-600"><strong>Check-in:</strong> Nov 10, 2026</p>
          <p className="text-sm text-neutral-600"><strong>Check-out:</strong> Nov 13, 2026</p>
          <p className="text-sm text-neutral-600"><strong>Total:</strong> Rs. 139,177.50 (Paid)</p>
        </div>
      </div>

      <div className="flex gap-3">
        <Button size="sm">Mark as Checked In</Button>
        <Button size="sm" variant="outline">Print Invoice</Button>
        <Button size="sm" variant="danger">Cancel Booking</Button>
      </div>
    </div>
  );
}
