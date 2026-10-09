import { CurrencyCode } from "@/types/enums";
import { formatCurrency, convertFromLKR, convertToLKR } from "@/utils/currency";

export class CurrencyService {
  format(amountInLKR: number, currency: CurrencyCode): string {
    return formatCurrency(amountInLKR, currency);
  }

  toForeign(amountInLKR: number, currency: CurrencyCode): number {
    return convertFromLKR(amountInLKR, currency);
  }

  toLKR(amountInForeign: number, currency: CurrencyCode): number {
    return convertToLKR(amountInForeign, currency);
  }
}
