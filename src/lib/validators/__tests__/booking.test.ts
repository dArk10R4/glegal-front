import { createBookingSchema } from "@/lib/validators/booking";

const validBooking = {
  lawyerId: "lawyer-1",
  serviceId: "service-1",
  date: "2025-04-01",
  startTime: "09:00",
  meetingType: "ONLINE" as const,
  idempotencyKey: "key-123",
};

describe("createBookingSchema", () => {
  it("passes with valid data", () => {
    const result = createBookingSchema.safeParse(validBooking);
    expect(result.success).toBe(true);
  });

  it("accepts optional clientNotes", () => {
    const result = createBookingSchema.safeParse({
      ...validBooking,
      clientNotes: "Please call me beforehand",
    });
    expect(result.success).toBe(true);
  });

  it("validates startTime regex (HH:MM)", () => {
    expect(
      createBookingSchema.safeParse({ ...validBooking, startTime: "9:00" })
        .success,
    ).toBe(false);
    expect(
      createBookingSchema.safeParse({ ...validBooking, startTime: "abc" })
        .success,
    ).toBe(false);
    expect(
      createBookingSchema.safeParse({ ...validBooking, startTime: "14:30" })
        .success,
    ).toBe(true);
  });

  it("validates meetingType enum", () => {
    expect(
      createBookingSchema.safeParse({
        ...validBooking,
        meetingType: "IN_PERSON",
      }).success,
    ).toBe(true);
    expect(
      createBookingSchema.safeParse({ ...validBooking, meetingType: "BOTH" })
        .success,
    ).toBe(true);
    expect(
      createBookingSchema.safeParse({ ...validBooking, meetingType: "PHONE" })
        .success,
    ).toBe(false);
  });

  it("rejects clientNotes over 2000 chars", () => {
    const result = createBookingSchema.safeParse({
      ...validBooking,
      clientNotes: "a".repeat(2001),
    });
    expect(result.success).toBe(false);
  });

  it("fails on empty required fields", () => {
    expect(
      createBookingSchema.safeParse({ ...validBooking, lawyerId: "" }).success,
    ).toBe(false);
    expect(
      createBookingSchema.safeParse({ ...validBooking, serviceId: "" }).success,
    ).toBe(false);
    expect(
      createBookingSchema.safeParse({ ...validBooking, date: "" }).success,
    ).toBe(false);
  });
});
