import type { Locale } from "./config";

const dictionaries = {
  en: () => import("../../../public/locales/en/common.json").then((module) => module.default),
  si: () => import("../../../public/locales/si/common.json").then((module) => module.default),
  ta: () => import("../../../public/locales/ta/common.json").then((module) => module.default),
};

export const getDictionary = async (locale: Locale) => {
  return dictionaries[locale]?.() ?? dictionaries.en();
};
