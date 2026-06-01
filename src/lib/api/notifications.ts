import apiClient from "./client";
import type { Notification, PaginatedResponse } from "@/types";

export const notificationsApi = {
  getNotifications(params?: { page?: number; limit?: number }) {
    return apiClient.get<PaginatedResponse<Notification>>("/notifications", {
      params,
    });
  },

  getUnreadCount() {
    return apiClient.get<{ count: number }>("/notifications/unread-count");
  },

  markAsRead(id: string) {
    return apiClient.put(`/notifications/${id}/read`);
  },

  markAllAsRead() {
    return apiClient.put("/notifications/read-all");
  },
};
