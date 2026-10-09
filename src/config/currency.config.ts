import { CurrencyCode } from "../types/enums";

export interface CurrencySetting {
  code: CurrencyCode;
  symbol: string;
  name: string;
  exchangeRateToLKR: number; // 1 Foreign Unit = X LKR
  decimals: number;
}

export const currencyConfig: {
  baseCurrency: CurrencyCode;
  supportedCurrencies: Record<CurrencyCode, CurrencySetting>;
} = {
  baseCurrency: CurrencyCode.LKR,
  supportedCurrencies: {
    [CurrencyCode.LKR]: {
      code: CurrencyCode.LKR,
      symbol: "Rs.",
      name: "Sri Lankan Rupee",
      exchangeRateToLKR: 1,
      decimals: 2,
    },
    [CurrencyCode.USD]: {
      code: CurrencyCode.USD,
      symbol: "$",
      name: "US Dollar",
      exchangeRateToLKR: 300.0,
      decimals: 2,
    },
    [CurrencyCode.EUR]: {
      code: CurrencyCode.EUR,
      symbol: "€",
      name: "Euro",
      exchangeRateToLKR: 325.0,
      decimals: 2,
    },
    [CurrencyCode.GBP]: {
      code: CurrencyCode.GBP,
      symbol: "£",
      name: "British Pound",
      exchangeRateToLKR: 380.0,
      decimals: 2,
    },
    [CurrencyCode.AUD]: {
      code: CurrencyCode.AUD,
      symbol: "A$",
      name: "Australian Dollar",
      exchangeRateToLKR: 195.0,
      decimals: 2,
    },
  },
};
