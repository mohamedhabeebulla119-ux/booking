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
    <div className="bg-neutral-50 rounded-xl p-5 border border-neutral-200 space-y-4">
      <h3 className="font-semibold text-neutral-900 border-b border-neutral-200 pb-2">
        Reservation Summary
      </h3>
      <div className="text-sm space-y-2 text-neutral-600">
        <div className="flex justify-between font-medium text-neutral-800">
          <span>{roomName}</span>
          <span>{nights} {nights === 1 ? "night" : "nights"}</span>
        </div>
        <div className="flex justify-between text-xs text-neutral-500">
          <span>Check-in: {checkIn}</span>
          <span>Check-out: {checkOut}</span>
        </div>
        <div className="border-t border-neutral-200 pt-2 flex justify-between">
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
        <div className="border-t border-neutral-200 pt-2 flex justify-between font-bold text-base text-neutral-900">
          <span>Total Amount</span>
          <span className="text-brand-600">{formatCurrency(total)}</span>
        </div>
      </div>
    </div>
  );
};
