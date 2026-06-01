const formatters: Record<string, Intl.NumberFormat> = {};

function getFormatter(locale: string): Intl.NumberFormat {
  if (!formatters[locale]) {
    formatters[locale] = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "AZN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return formatters[locale];
}

export function formatCurrency(
  amount: number,
  locale: string = "az-AZ",
): string {
  return getFormatter(locale).format(amount);
}

export function formatCurrencyShort(amount: number): string {
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1)}K ₼`;
  }
  return `${amount} ₼`;
}
