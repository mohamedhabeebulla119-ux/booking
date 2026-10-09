import React from "react";
import { formatCurrency } from "@/utils/currency";

export interface BookingSummaryProps {
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  subTotal: number;
  serviceCharge: number;
  taxAmount: number;
  total: number;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  roomName,
  checkIn,
  checkOut,
  nights,
  subTotal,
  serviceCharge,
  taxAmount,
  total,
}) => {
  return (
    <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 space-y-4">
      <h3 className="font-semibold text-slate-900 border-b border-slate-200 pb-2">
        Reservation Summary
      </h3>
      <div className="text-sm space-y-2 text-slate-600">
        <div className="flex justify-between font-medium text-slate-800">
          <span>{roomName}</span>
          <span>{nights} {nights === 1 ? "night" : "nights"}</span>
        </div>
        <div className="flex justify-between text-xs text-slate-500">
          <span>Check-in: {checkIn}</span>
          <span>Check-out: {checkOut}</span>
        </div>
        <div className="border-t border-slate-200 pt-2 flex justify-between">
          <span>Subtotal</span>
          <span>{formatCurrency(subTotal)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span>Service Charge (10%)</span>
          <span>{formatCurrency(serviceCharge)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span>Taxes (VAT + SSCL)</span>
          <span>{formatCurrency(taxAmount)}</span>
        </div>
        <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-base text-slate-900">
          <span>Total Amount</span>
          <span className="text-sky-600">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
};
