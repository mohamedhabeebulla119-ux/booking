import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function BookingConfirmationPage() {
  return (
    <div className="max-w-xl mx-auto py-12 text-center">
      <Card className="space-y-6">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl">
          ✓
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reservation Confirmed!</h1>
          <p className="text-xs text-slate-500 mt-1">Reference: <strong>LK-BK-2026-0842</strong></p>
        </div>
        <p className="text-sm text-slate-600">
          A confirmation email and receipt has been sent to your email address. We look forward to seeing you at HotelBoss!
        </p>
        <div className="pt-4 border-t border-slate-100 flex justify-center gap-4">
          <Link href="/bookings">
            <Button variant="outline">View My Bookings</Button>
          </Link>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
