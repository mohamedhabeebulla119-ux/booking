import { computeBookingPrice, PriceBreakdown } from "@/utils/pricing";

export class PricingService {
  calculateTotal(ratePerNight: number, nights: number): PriceBreakdown {
    return computeBookingPrice(ratePerNight, nights);
  }
}
