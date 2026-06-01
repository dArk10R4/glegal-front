import apiClient from "./client";
import type { Lawyer, Service, Review } from "@/types";
import type {
  PaginatedResponse,
  LawyerSearchParams,
  AvailableSlot,
} from "@/types";

export const lawyersApi = {
  search(params: LawyerSearchParams) {
    return apiClient.get<PaginatedResponse<Lawyer>>("/lawyers", { params });
  },

  getBySlug(slug: string) {
    return apiClient.get<Lawyer>(`/lawyers/${slug}`);
  },

  getServices(lawyerId: string) {
    return apiClient.get<Service[]>(`/lawyers/${lawyerId}/services`);
  },

  getReviews(lawyerId: string, params?: { page?: number; size?: number }) {
    return apiClient.get<PaginatedResponse<Review>>(
      `/lawyers/${lawyerId}/reviews`,
      { params },
    );
  },

  getSlots(lawyerId: string, month: string, serviceId?: string) {
    return apiClient.get<AvailableSlot[]>(`/lawyers/${lawyerId}/slots`, {
      params: { month, serviceId },
    });
  },
};
