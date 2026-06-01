import apiClient from "./client";
import type { Booking, PaginatedResponse } from "@/types";
import type { MeetingType } from "@/types";

export interface CreateBookingRequest {
  lawyerId: string;
  serviceId: string;
  date: string;
  startTime: string;
  meetingType: MeetingType;
  clientNotes?: string;
  idempotencyKey: string;
}

export const bookingsApi = {
  create(data: CreateBookingRequest) {
    return apiClient.post<Booking>("/client/bookings", data);
  },

  getClientBookings(params?: { status?: string; page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<Booking>>("/client/bookings", {
      params,
    });
  },

  getClientBooking(id: string) {
    return apiClient.get<Booking>(`/client/bookings/${id}`);
  },

  cancelBooking(id: string) {
    return apiClient.put(`/client/bookings/${id}/cancel`);
  },

  getLawyerAppointments(params?: { tab?: string; page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<Booking>>("/lawyer/appointments", {
      params,
    });
  },

  approveBooking(id: string) {
    return apiClient.put(`/lawyer/appointments/${id}/approve`);
  },

  rejectBooking(id: string, reason: string) {
    return apiClient.put(`/lawyer/appointments/${id}/reject`, { reason });
  },

  completeBooking(id: string) {
    return apiClient.put(`/lawyer/appointments/${id}/complete`);
  },

  markNoShow(id: string) {
    return apiClient.put(`/lawyer/appointments/${id}/no-show`);
  },
};
