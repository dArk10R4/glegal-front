import apiClient from "./client";
import type { Review, PaginatedResponse } from "@/types";

export interface CreateReviewRequest {
  bookingId: string;
  rating: number;
  comment?: string;
}

export const reviewsApi = {
  create(data: CreateReviewRequest) {
    return apiClient.post<Review>("/client/reviews", data);
  },

  getClientReviews(params?: { page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<Review>>("/client/reviews", {
      params,
    });
  },
};
