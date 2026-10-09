import React from "react";

export default function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Customer Directory</h1>
        <p className="text-xs text-slate-500 mt-1">Registered guests, stay histories, and contact info</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600 font-semibold">
            <tr>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Phone</th>
              <th className="px-4 py-3 text-left">Total Stays</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-4 py-3 font-semibold text-slate-900">John Doe</td>
              <td className="px-4 py-3 text-slate-600">john.doe@example.com</td>
              <td className="px-4 py-3 text-slate-600">+94 77 123 4567</td>
              <td className="px-4 py-3 text-slate-600">3 Stays</td>
              <td className="px-4 py-3 text-right text-xs text-sky-600 hover:underline">View History</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
