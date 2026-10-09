import { CurrencyCode } from "../types/enums";
import { currencyConfig } from "../config/currency.config";

export function formatCurrency(
  amountInLKR: number,
  targetCurrency: CurrencyCode = CurrencyCode.LKR
): string {
  const config = currencyConfig.supportedCurrencies[targetCurrency] || currencyConfig.supportedCurrencies[CurrencyCode.LKR];
  const convertedAmount = amountInLKR / config.exchangeRateToLKR;

  return `${config.symbol} ${convertedAmount.toLocaleString("en-LK", {
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  })}`;
}

export function convertFromLKR(amountInLKR: number, targetCurrency: CurrencyCode): number {
  const config = currencyConfig.supportedCurrencies[targetCurrency] || currencyConfig.supportedCurrencies[CurrencyCode.LKR];
  return Math.round((amountInLKR / config.exchangeRateToLKR) * 100) / 100;
}

export function convertToLKR(amountInForeign: number, sourceCurrency: CurrencyCode): number {
  const config = currencyConfig.supportedCurrencies[sourceCurrency] || currencyConfig.supportedCurrencies[CurrencyCode.LKR];
  return Math.round(amountInForeign * config.exchangeRateToLKR * 100) / 100;
}
