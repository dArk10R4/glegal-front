import apiClient from "./client";
import type { Lawyer, Service, User, PaginatedResponse } from "@/types";
import type { MeetingType, RecurrenceType } from "@/types";

export interface CreateServiceRequest {
  name: string;
  description?: string;
  durationMinutes: number;
  priceAzn: number;
  meetingType: MeetingType;
  isRecurring?: boolean;
  recurrenceType?: RecurrenceType;
  maxPerDay?: number;
}

export const lawyerDashboardApi = {
  getProfile() {
    return apiClient.get<Lawyer>("/lawyer/profile");
  },

  updateProfile(data: Partial<Lawyer>) {
    return apiClient.put<Lawyer>("/lawyer/profile", data);
  },

  getClients(params?: { page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<User>>("/lawyer/clients", {
      params,
    });
  },

  getClient(id: string) {
    return apiClient.get<User>(`/lawyer/clients/${id}`);
  },

  getServices() {
    return apiClient.get<Service[]>("/lawyer/services");
  },

  createService(data: CreateServiceRequest) {
    return apiClient.post<Service>("/lawyer/services", data);
  },

  updateService(id: string, data: Partial<CreateServiceRequest>) {
    return apiClient.put<Service>(`/lawyer/services/${id}`, data);
  },

  deleteService(id: string) {
    return apiClient.delete(`/lawyer/services/${id}`);
  },

  toggleService(id: string) {
    return apiClient.patch(`/lawyer/services/${id}/toggle`);
  },
};
