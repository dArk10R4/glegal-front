import { format, formatDistanceToNow, isToday, isYesterday, type Locale as DateFnsLocale } from "date-fns";
import { az } from "date-fns/locale/az";
import { ru } from "date-fns/locale/ru";
import { enUS } from "date-fns/locale/en-US";
import { tr } from "date-fns/locale/tr";

const localeMap: Record<string, DateFnsLocale> = {
  az,
  ru,
  en: enUS,
  tr,
};

function getLocale(lang: string = "az"): DateFnsLocale {
  return localeMap[lang] || az;
}

export function formatDate(
  date: string | Date,
  pattern: string = "dd MMM yyyy",
  lang: string = "az",
): string {
  return format(new Date(date), pattern, { locale: getLocale(lang) });
}

export function formatDateTime(
  date: string | Date,
  lang: string = "az",
): string {
  return format(new Date(date), "dd MMM yyyy, HH:mm", {
    locale: getLocale(lang),
  });
}

export function formatRelativeTime(
  date: string | Date,
  lang: string = "az",
): string {
  return formatDistanceToNow(new Date(date), {
    addSuffix: true,
    locale: getLocale(lang),
  });
}

export function formatMessageTime(
  date: string | Date,
  lang: string = "az",
): string {
  const d = new Date(date);
  if (isToday(d)) return format(d, "HH:mm");
  if (isYesterday(d)) return `Dünən ${format(d, "HH:mm")}`;
  return format(d, "dd MMM, HH:mm", { locale: getLocale(lang) });
}

export function formatTimeSlot(startTime: string, endTime: string): string {
  return `${startTime} - ${endTime}`;
}
