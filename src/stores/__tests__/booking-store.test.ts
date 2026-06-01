import { useBookingStore } from "@/stores/booking-store";
import type { Lawyer, Service } from "@/types";

const getState = () => useBookingStore.getState();

const mockLawyer = { id: "lawyer-1", name: "Test Lawyer" } as Lawyer;
const mockService = {
  id: "service-1",
  name: "Consultation",
  durationMinutes: 60,
} as Service;

beforeEach(() => {
  getState().reset();
});

describe("booking-store", () => {
  it("has null initial state", () => {
    expect(getState().lawyerId).toBeNull();
    expect(getState().lawyer).toBeNull();
    expect(getState().service).toBeNull();
    expect(getState().date).toBeNull();
    expect(getState().startTime).toBeNull();
    expect(getState().endTime).toBeNull();
    expect(getState().meetingType).toBeNull();
    expect(getState().clientNotes).toBe("");
    expect(getState().bookingId).toBeNull();
  });

  it("setLawyer sets both lawyer and lawyerId", () => {
    getState().setLawyer(mockLawyer);
    expect(getState().lawyer).toEqual(mockLawyer);
    expect(getState().lawyerId).toBe("lawyer-1");
  });

  it("setService sets service", () => {
    getState().setService(mockService);
    expect(getState().service).toEqual(mockService);
  });

  it("setSchedule sets date, startTime, endTime", () => {
    getState().setSchedule("2025-04-01", "09:00", "10:00");
    expect(getState().date).toBe("2025-04-01");
    expect(getState().startTime).toBe("09:00");
    expect(getState().endTime).toBe("10:00");
  });

  it("setMeetingType sets meetingType", () => {
    getState().setMeetingType("ONLINE");
    expect(getState().meetingType).toBe("ONLINE");
  });

  it("setClientNotes sets notes", () => {
    getState().setClientNotes("Please bring documents");
    expect(getState().clientNotes).toBe("Please bring documents");
  });

  it("setBookingId sets bookingId and bookingCreatedAt", () => {
    getState().setBookingId("booking-1", "2025-04-01T10:00:00Z");
    expect(getState().bookingId).toBe("booking-1");
    expect(getState().bookingCreatedAt).toBe("2025-04-01T10:00:00Z");
  });

  it("reset returns to initial state", () => {
    getState().setLawyer(mockLawyer);
    getState().setService(mockService);
    getState().setSchedule("2025-04-01", "09:00", "10:00");
    getState().reset();
    expect(getState().lawyerId).toBeNull();
    expect(getState().service).toBeNull();
    expect(getState().date).toBeNull();
  });
});
