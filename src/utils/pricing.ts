import { taxConfig } from "../config/taxes.config";

export interface PriceBreakdown {
  nights: number;
  ratePerNight: number;
  subTotal: number;
  serviceCharge: number;
  taxAmount: number;
  totalAmount: number;
}

export function computeBookingPrice(ratePerNight: number, nights: number): PriceBreakdown {
  const subTotal = ratePerNight * nights;
  const serviceCharge = (subTotal * taxConfig.serviceChargePercentage) / 100;
  const taxableAmount = subTotal + serviceCharge;
  const taxAmount = (taxableAmount * (taxConfig.vatPercentage + taxConfig.ssclPercentage)) / 100;
  const totalAmount = Math.round((subTotal + serviceCharge + taxAmount) * 100) / 100;

  return {
    nights,
    ratePerNight,
    subTotal,
    serviceCharge: Math.round(serviceCharge * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    totalAmount,
  };
}
