import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function AdminRoomsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Room Inventory</h1>
          <p className="text-xs text-slate-500 mt-1">Manage physical rooms, status, and pricing</p>
        </div>
        <Link
          href="/admin/rooms/new"
          className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700"
        >
          + Add New Room
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600 font-semibold">
            <tr>
              <th className="px-4 py-3 text-left">Room #</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Floor</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-4 py-3 font-semibold text-slate-900">101</td>
              <td className="px-4 py-3 text-slate-600">Deluxe Ocean Suite</td>
              <td className="px-4 py-3 text-slate-600">Floor 1</td>
              <td className="px-4 py-3"><Badge variant="success">Available</Badge></td>
              <td className="px-4 py-3 text-right space-x-2">
                <Link href="/admin/rooms/101/edit" className="text-sky-600 hover:underline text-xs">
                  Edit
                </Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
