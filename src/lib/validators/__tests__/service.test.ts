import { createServiceSchema } from "@/lib/validators/service";

const validService = {
  name: "Legal Consultation",
  durationMinutes: 60,
  priceAzn: 100,
  meetingType: "ONLINE" as const,
};

describe("createServiceSchema", () => {
  it("passes with valid data", () => {
    const result = createServiceSchema.safeParse(validService);
    expect(result.success).toBe(true);
  });

  it("defaults isRecurring to false", () => {
    const result = createServiceSchema.safeParse(validService);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.isRecurring).toBe(false);
    }
  });

  it("validates durationMinutes minimum (15)", () => {
    expect(
      createServiceSchema.safeParse({ ...validService, durationMinutes: 14 })
        .success,
    ).toBe(false);
    expect(
      createServiceSchema.safeParse({ ...validService, durationMinutes: 15 })
        .success,
    ).toBe(true);
  });

  it("validates durationMinutes maximum (480)", () => {
    expect(
      createServiceSchema.safeParse({ ...validService, durationMinutes: 481 })
        .success,
    ).toBe(false);
    expect(
      createServiceSchema.safeParse({ ...validService, durationMinutes: 480 })
        .success,
    ).toBe(true);
  });

  it("validates priceAzn is non-negative", () => {
    expect(
      createServiceSchema.safeParse({ ...validService, priceAzn: -1 }).success,
    ).toBe(false);
    expect(
      createServiceSchema.safeParse({ ...validService, priceAzn: 0 }).success,
    ).toBe(true);
  });

  it("accepts optional fields", () => {
    const result = createServiceSchema.safeParse({
      ...validService,
      description: "Detailed legal advice",
      isRecurring: true,
      recurrenceType: "WEEKLY",
      maxPerDay: 5,
    });
    expect(result.success).toBe(true);
  });

  it("validates recurrenceType enum", () => {
    expect(
      createServiceSchema.safeParse({
        ...validService,
        recurrenceType: "DAILY",
      }).success,
    ).toBe(false);
    expect(
      createServiceSchema.safeParse({
        ...validService,
        recurrenceType: "MONTHLY",
      }).success,
    ).toBe(true);
  });

  it("fails on empty name", () => {
    const result = createServiceSchema.safeParse({
      ...validService,
      name: "",
    });
    expect(result.success).toBe(false);
  });
});
