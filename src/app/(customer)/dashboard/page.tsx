import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

export default function CustomerDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome Back, Guest</h1>
          <p className="text-xs text-slate-500 mt-1">Manage your hotel reservations and account</p>
        </div>
        <Link
          href="/rooms"
          className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700"
        >
          Book a New Stay
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <p className="text-xs text-slate-500">Upcoming Stays</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">1</h3>
          <Link href="/bookings" className="text-xs text-sky-600 mt-2 block hover:underline">
            View booking details →
          </Link>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">Completed Stays</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">3</h3>
          <Link href="/bookings" className="text-xs text-sky-600 mt-2 block hover:underline">
            View booking history →
          </Link>
        </Card>
        <Card>
          <p className="text-xs text-slate-500">HotelBoss Rewards</p>
          <h3 className="text-2xl font-bold text-slate-800 mt-1">Silver Member</h3>
          <span className="text-xs text-slate-400 mt-2 block">10% spa discount</span>
        </Card>
      </div>
    </div>
  );
}
