import React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function BookingPaymentPage() {
  return (
    <div className="max-w-2xl mx-auto py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Select Payment Method</h1>
      <Card className="space-y-6">
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-slate-50">
            <input type="radio" name="paymentMethod" defaultChecked />
            <div>
              <p className="font-semibold text-sm text-slate-900">PayHere (Sri Lanka & International Cards)</p>
              <p className="text-xs text-slate-500">Supports Visa, MasterCard, FriMi, Genie, LANKAQR</p>
            </div>
          </label>
          <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-slate-50">
            <input type="radio" name="paymentMethod" />
            <div>
              <p className="font-semibold text-sm text-slate-900">Credit / Debit Card (Stripe)</p>
              <p className="text-xs text-slate-500">Global cards accepted securely</p>
            </div>
          </label>
        </div>

        <div className="border-t border-slate-100 pt-4 flex justify-between items-center">
          <span className="font-semibold text-slate-800">Total: Rs. 139,177.50</span>
          <Link href="/booking/confirmation">
            <Button>Complete Payment</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
