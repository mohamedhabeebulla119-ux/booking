"use client";

import React, { useState } from "react";
import { CurrencyCode } from "@/types/enums";
import { currencyConfig } from "@/config/currency.config";

export const CurrencySelector: React.FC = () => {
  const [selected, setSelected] = useState<CurrencyCode>(currencyConfig.baseCurrency);

  return (
    <select
      value={selected}
      onChange={(e) => setSelected(e.target.value as CurrencyCode)}
      className="text-xs font-medium bg-neutral-100 border border-neutral-200 rounded-md px-2 py-1 text-neutral-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
    >
      {Object.values(currencyConfig.supportedCurrencies).map((curr) => (
        <option key={curr.code} value={curr.code}>
          {curr.code} ({curr.symbol})
        </option>
      ))}
    </select>
  );
};
