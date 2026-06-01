export const locales = ["az", "ru", "en", "tr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "az";

export const localeNames: Record<Locale, string> = {
  az: "Azərbaycan",
  ru: "Русский",
  en: "English",
  tr: "Türkçe",
};

export const localeFlags: Record<Locale, string> = {
  az: "🇦🇿",
  ru: "🇷🇺",
  en: "🇬🇧",
  tr: "🇹🇷",
};
