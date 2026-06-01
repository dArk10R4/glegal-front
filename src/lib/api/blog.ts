import apiClient from "./client";
import type { BlogPost, PaginatedResponse } from "@/types";

export const blogApi = {
  getPosts(params?: {
    category?: string;
    q?: string;
    page?: number;
    size?: number;
  }) {
    return apiClient.get<PaginatedResponse<BlogPost>>("/blog", { params });
  },

  getLatest(count: number = 3) {
    return apiClient.get<BlogPost[]>("/blog/latest", { params: { count } });
  },

  getBySlug(slug: string) {
    return apiClient.get<BlogPost>(`/blog/${slug}`);
  },
};
