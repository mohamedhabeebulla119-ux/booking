import { getHotelSettings } from "./hotel-settings";

/**
 * Dynamic Hotel Surcharges & Taxes
 * Configured exclusively by the Hotel Administrator in /admin/settings.
 */
export const getActiveTaxConfig = () => {
  const settings = getHotelSettings();
  return {
    serviceChargePercentage: settings.enableServiceCharge ? Number(settings.serviceChargePercentage) : 0,
    vatPercentage: settings.enableVat ? Number(settings.vatPercentage) : 0,
    cityTaxAmount: settings.enableCityTax ? Number(settings.cityTaxAmount) : 0,
    taxPricingMode: settings.taxPricingMode,
    currency: settings.currency,
  };
};

// Backwards-compatible export
export const taxConfig = {
  get serviceChargePercentage() {
    return getActiveTaxConfig().serviceChargePercentage;
  },
  get vatPercentage() {
    return getActiveTaxConfig().vatPercentage;
  },
  ssclPercentage: 0,
  tourismDevelopmentLevy: 0,
};
