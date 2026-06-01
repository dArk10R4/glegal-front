import apiClient from "./client";
import type { User } from "@/types";

export const usersApi = {
  getMe() {
    return apiClient.get<User>("/users/me");
  },

  updateMe(data: Partial<User>) {
    return apiClient.put<User>("/users/me", data);
  },

  changePassword(currentPassword: string, newPassword: string) {
    return apiClient.put("/users/me/password", {
      currentPassword,
      newPassword,
    });
  },
};
