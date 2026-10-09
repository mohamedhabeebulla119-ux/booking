import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function AdminBookingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reservations & Bookings</h1>
          <p className="text-xs text-slate-500 mt-1">Monitor check-ins, check-outs, and booking statuses</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600 font-semibold">
            <tr>
              <th className="px-4 py-3 text-left">Booking ID</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Room</th>
              <th className="px-4 py-3 text-left">Stay Dates</th>
              <th className="px-4 py-3 text-left">Amount</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-4 py-3 font-semibold text-slate-900">LK-BK-2026-0842</td>
              <td className="px-4 py-3 text-slate-700">John Doe</td>
              <td className="px-4 py-3 text-slate-600">Room 101</td>
              <td className="px-4 py-3 text-slate-600">Nov 10 – Nov 13</td>
              <td className="px-4 py-3 text-slate-900 font-medium">Rs. 139,177.50</td>
              <td className="px-4 py-3"><Badge variant="success">Confirmed</Badge></td>
              <td className="px-4 py-3 text-right">
                <Link href="/admin/bookings/LK-BK-2026-0842" className="text-sky-600 hover:underline text-xs">
                  Manage
                </Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
