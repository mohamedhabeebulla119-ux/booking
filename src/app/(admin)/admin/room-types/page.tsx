import React from "react";
import { Button } from "@/components/ui/button";

export default function AdminRoomTypesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Room Types</h1>
          <p className="text-xs text-slate-500 mt-1">Configure categories, base rates, and guest capacities</p>
        </div>
        <Button size="sm">+ Create Room Type</Button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600 font-semibold">
            <tr>
              <th className="px-4 py-3 text-left">Type Name</th>
              <th className="px-4 py-3 text-left">Base Rate (LKR)</th>
              <th className="px-4 py-3 text-left">Capacity</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-4 py-3 font-semibold text-slate-900">Deluxe Ocean Suite</td>
              <td className="px-4 py-3 text-slate-600">Rs. 35,000.00</td>
              <td className="px-4 py-3 text-slate-600">2 Adults, 1 Child</td>
              <td className="px-4 py-3 text-right text-xs text-sky-600 hover:underline">Edit</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
