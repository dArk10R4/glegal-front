import type { Locale } from "./config";

const dictionaries: Record<Locale, () => Promise<Record<string, unknown>>> = {
  az: () => import("@/../public/locales/az/common.json").then((m) => m.default),
  ru: () => import("@/../public/locales/ru/common.json").then((m) => m.default),
  en: () => import("@/../public/locales/en/common.json").then((m) => m.default),
  tr: () => import("@/../public/locales/tr/common.json").then((m) => m.default),
};

export async function getDictionary(locale: Locale) {
  return dictionaries[locale]();
}
