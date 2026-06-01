vi.mock("@/lib/api/client", () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
  },
}));

import apiClient from "@/lib/api/client";
import { bookingsApi } from "@/lib/api/bookings";

describe("bookingsApi", () => {
  it("create calls POST /client/bookings", () => {
    const data = {
      lawyerId: "l1",
      serviceId: "s1",
      date: "2025-04-01",
      startTime: "09:00",
      meetingType: "ONLINE" as const,
      idempotencyKey: "key-1",
    };
    bookingsApi.create(data);
    expect(apiClient.post).toHaveBeenCalledWith("/client/bookings", data);
  });

  it("getClientBookings calls GET /client/bookings with params", () => {
    const params = { status: "CONFIRMED", page: 1, limit: 10 };
    bookingsApi.getClientBookings(params);
    expect(apiClient.get).toHaveBeenCalledWith("/client/bookings", { params });
  });

  it("getClientBooking calls GET /client/bookings/:id", () => {
    bookingsApi.getClientBooking("booking-1");
    expect(apiClient.get).toHaveBeenCalledWith("/client/bookings/booking-1");
  });

  it("cancelBooking calls PUT /client/bookings/:id/cancel", () => {
    bookingsApi.cancelBooking("booking-1");
    expect(apiClient.put).toHaveBeenCalledWith(
      "/client/bookings/booking-1/cancel",
    );
  });

  it("getLawyerAppointments calls GET /lawyer/appointments", () => {
    const params = { tab: "upcoming", page: 1 };
    bookingsApi.getLawyerAppointments(params);
    expect(apiClient.get).toHaveBeenCalledWith("/lawyer/appointments", {
      params,
    });
  });

  it("approveBooking calls PUT /lawyer/appointments/:id/approve", () => {
    bookingsApi.approveBooking("b1");
    expect(apiClient.put).toHaveBeenCalledWith(
      "/lawyer/appointments/b1/approve",
    );
  });

  it("rejectBooking calls PUT with reason", () => {
    bookingsApi.rejectBooking("b1", "Schedule conflict");
    expect(apiClient.put).toHaveBeenCalledWith(
      "/lawyer/appointments/b1/reject",
      { reason: "Schedule conflict" },
    );
  });

  it("completeBooking calls PUT /lawyer/appointments/:id/complete", () => {
    bookingsApi.completeBooking("b1");
    expect(apiClient.put).toHaveBeenCalledWith(
      "/lawyer/appointments/b1/complete",
    );
  });

  it("markNoShow calls PUT /lawyer/appointments/:id/no-show", () => {
    bookingsApi.markNoShow("b1");
    expect(apiClient.put).toHaveBeenCalledWith(
      "/lawyer/appointments/b1/no-show",
    );
  });
});
