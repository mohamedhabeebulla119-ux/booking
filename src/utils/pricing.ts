import { getActiveTaxConfig } from "../config/taxes.config";

export interface PriceBreakdown {
  nights: number;
  ratePerNight: number;
  subTotal: number;
  serviceCharge: number;
  taxAmount: number;
  cityTax: number;
  totalAmount: number;
  pricingMode: "INCLUDED" | "EXCLUDED";
  currency: string;
}

export function computeBookingPrice(ratePerNight: number, nights: number): PriceBreakdown {
  const taxInfo = getActiveTaxConfig();
  const subTotal = ratePerNight * nights;

  let serviceCharge = 0;
  let taxAmount = 0;
  let cityTax = 0;
  let totalAmount = subTotal;

  if (taxInfo.taxPricingMode === "EXCLUDED") {
    // Taxes are added on top of base rate
    if (taxInfo.serviceChargePercentage > 0) {
      serviceCharge = (subTotal * taxInfo.serviceChargePercentage) / 100;
    }

    const taxableAmount = subTotal + serviceCharge;
    if (taxInfo.vatPercentage > 0) {
      taxAmount = (taxableAmount * taxInfo.vatPercentage) / 100;
    }

    if (taxInfo.cityTaxAmount > 0) {
      cityTax = taxInfo.cityTaxAmount * nights;
    }

    totalAmount = Math.round((subTotal + serviceCharge + taxAmount + cityTax) * 100) / 100;
  } else {
    // Taxes are included in room rate
    totalAmount = subTotal;
    if (taxInfo.vatPercentage > 0) {
      // Back-calculate portion of price that represents VAT for invoice transparency
      taxAmount = Math.round(((subTotal * taxInfo.vatPercentage) / (100 + taxInfo.vatPercentage)) * 100) / 100;
    }
  }

  return {
    nights,
    ratePerNight,
    subTotal,
    serviceCharge: Math.round(serviceCharge * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    cityTax: Math.round(cityTax * 100) / 100,
    totalAmount,
    pricingMode: taxInfo.taxPricingMode,
    currency: taxInfo.currency || "USD",
  };
}
