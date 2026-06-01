import { formatCurrency, formatCurrencyShort } from "@/lib/utils/format-currency";

describe("formatCurrency", () => {
  it("formats with default locale", () => {
    const result = formatCurrency(100);
    expect(result).toContain("100");
  });

  it("formats zero", () => {
    const result = formatCurrency(0);
    expect(result).toContain("0");
  });

  it("formats decimals with two fraction digits", () => {
    const result = formatCurrency(99.5);
    expect(result).toContain("99");
    expect(result).toContain("50");
  });

  it("formats large numbers", () => {
    const result = formatCurrency(10000);
    expect(result).toBeTruthy();
  });

  it("respects custom locale", () => {
    const result = formatCurrency(100, "en-US");
    expect(result).toBeTruthy();
  });
});

describe("formatCurrencyShort", () => {
  it("returns amount with manat sign for values under 1000", () => {
    expect(formatCurrencyShort(500)).toBe("500 ₼");
  });

  it("returns K format for 1000+", () => {
    expect(formatCurrencyShort(1500)).toBe("1.5K ₼");
  });

  it("handles exactly 1000", () => {
    expect(formatCurrencyShort(1000)).toBe("1.0K ₼");
  });

  it("handles zero", () => {
    expect(formatCurrencyShort(0)).toBe("0 ₼");
  });
});
