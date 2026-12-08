"use client";

import React, { useState } from "react";

export const LanguageSelector: React.FC = () => {
  const [locale, setLocale] = useState("en");

  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value)}
      className="text-xs font-medium bg-neutral-100 border border-neutral-200 rounded-md px-2 py-1 text-neutral-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
    >
      <option value="en">English</option>
      <option value="si">සිංහල</option>
      <option value="ta">தமிழ்</option>
    </select>
  );
};
