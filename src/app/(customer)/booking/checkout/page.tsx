import React from "react";
import Link from "next/link";
import { BookingSummary } from "@/features/bookings/components/booking-summary";
import { Input } from "@/components/ui/input";

export default function BookingCheckoutPage() {
  return (
    <div className="max-w-5xl mx-auto py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Guest Details & Booking</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4 bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">Primary Guest Contact</h2>
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" defaultValue="John" />
            <Input label="Last Name" defaultValue="Doe" />
          </div>
          <Input label="Email Address" type="email" defaultValue="john.doe@example.com" />
          <Input label="Phone Number / WhatsApp" defaultValue="+94 77 123 4567" />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Special Requests</label>
            <textarea
              className="w-full border border-slate-300 rounded-lg p-2 text-sm"
              rows={3}
              placeholder="Airport transfer, high floor, dietary preferences..."
            />
          </div>
          <Link
            href="/booking/payment"
            className="inline-block mt-4 px-6 py-2.5 bg-sky-600 text-white rounded-lg text-sm font-medium hover:bg-sky-700"
          >
            Proceed to Payment →
          </Link>
        </div>

        <div className="md:col-span-1">
          <BookingSummary
            roomName="Deluxe Ocean Suite"
            checkIn="2026-11-10"
            checkOut="2026-11-13"
            nights={3}
            subTotal={105000}
            serviceCharge={10500}
            taxAmount={23677.5}
            total={139177.5}
          />
        </div>
      </div>
    </div>
  );
}
