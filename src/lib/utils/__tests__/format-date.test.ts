import {
  formatDate,
  formatDateTime,
  formatRelativeTime,
  formatMessageTime,
  formatTimeSlot,
} from "@/lib/utils/format-date";

describe("formatDate", () => {
  it("formats with default pattern and locale", () => {
    const result = formatDate("2025-03-15");
    expect(result).toBeTruthy();
    expect(result).toContain("15");
  });

  it("accepts custom pattern", () => {
    const result = formatDate("2025-03-15", "yyyy-MM-dd");
    expect(result).toBe("2025-03-15");
  });

  it("accepts Date object", () => {
    const result = formatDate(new Date(2025, 2, 15), "yyyy-MM-dd");
    expect(result).toBe("2025-03-15");
  });

  it("works with english locale", () => {
    const result = formatDate("2025-03-15", "dd MMM yyyy", "en");
    expect(result).toBe("15 Mar 2025");
  });
});

describe("formatDateTime", () => {
  it("returns date and time", () => {
    const result = formatDateTime("2025-03-15T14:30:00", "en");
    expect(result).toContain("15");
    expect(result).toContain("Mar");
    expect(result).toContain("14:30");
  });
});

describe("formatRelativeTime", () => {
  it("returns a non-empty relative string", () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    const result = formatRelativeTime(yesterday, "en");
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
  });
});

describe("formatMessageTime", () => {
  it("returns HH:mm for today", () => {
    const now = new Date();
    now.setHours(14, 30, 0, 0);
    const result = formatMessageTime(now);
    expect(result).toBe("14:30");
  });

  it('returns "Dünən HH:mm" for yesterday', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(9, 15, 0, 0);
    const result = formatMessageTime(yesterday);
    expect(result).toMatch(/^Dünən 09:15$/);
  });

  it("returns full format for older dates", () => {
    const old = new Date("2024-01-10T10:00:00");
    const result = formatMessageTime(old, "en");
    expect(result).toContain("10");
    expect(result).toContain("Jan");
  });
});

describe("formatTimeSlot", () => {
  it("returns formatted time range", () => {
    expect(formatTimeSlot("09:00", "10:00")).toBe("09:00 - 10:00");
  });
});
