import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function BookingsHistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
        <p className="text-xs text-slate-500 mt-1">Review past and upcoming reservations</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600 font-semibold">
            <tr>
              <th className="px-4 py-3 text-left">Booking Ref</th>
              <th className="px-4 py-3 text-left">Room</th>
              <th className="px-4 py-3 text-left">Dates</th>
              <th className="px-4 py-3 text-left">Total</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-4 py-3 font-medium text-slate-900">LK-BK-2026-0842</td>
              <td className="px-4 py-3 text-slate-600">Deluxe Ocean Suite</td>
              <td className="px-4 py-3 text-slate-600">Nov 10 – Nov 13, 2026</td>
              <td className="px-4 py-3 text-slate-900 font-medium">Rs. 139,177.50</td>
              <td className="px-4 py-3"><Badge variant="success">Confirmed</Badge></td>
              <td className="px-4 py-3 text-right">
                <Link href="/bookings/LK-BK-2026-0842" className="text-sky-600 hover:underline text-xs">
                  View Details
                </Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
