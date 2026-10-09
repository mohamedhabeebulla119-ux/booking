import React from "react";
import { Badge } from "@/components/ui/badge";

export default function AdminPaymentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payment Transactions</h1>
        <p className="text-xs text-slate-500 mt-1">Audit transactions, PayHere & Stripe settlement records</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-slate-600 font-semibold">
            <tr>
              <th className="px-4 py-3 text-left">Transaction ID</th>
              <th className="px-4 py-3 text-left">Booking Ref</th>
              <th className="px-4 py-3 text-left">Gateway</th>
              <th className="px-4 py-3 text-left">Amount</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-4 py-3 font-semibold text-slate-900">PH_32001928</td>
              <td className="px-4 py-3 text-slate-600">LK-BK-2026-0842</td>
              <td className="px-4 py-3 text-slate-600 uppercase font-medium text-xs">PayHere</td>
              <td className="px-4 py-3 text-slate-900 font-medium">Rs. 139,177.50</td>
              <td className="px-4 py-3"><Badge variant="success">Completed</Badge></td>
              <td className="px-4 py-3 text-right text-xs text-slate-500">Oct 05, 2026</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
