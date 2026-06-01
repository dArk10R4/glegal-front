import apiClient from "./client";
import type { AuthTokens, LoginRequest, RegisterRequest } from "@/types";
import type { User } from "@/types";
import { tokenManager } from "@/lib/auth/token-manager";

export const authApi = {
  login(data: LoginRequest) {
    return apiClient.post<AuthTokens>("/auth/login", data);
  },

  register(data: RegisterRequest) {
    return apiClient.post<AuthTokens>("/auth/register", data);
  },

  refresh(refreshToken: string) {
    return apiClient.post<AuthTokens>("/auth/refresh", { refreshToken });
  },

  logout() {
    const refreshToken = tokenManager.getRefreshToken();
    return apiClient.post("/auth/logout", { refreshToken });
  },

  verifyEmail(token: string) {
    return apiClient.get(`/auth/verify-email/${token}`);
  },

  forgotPassword(email: string) {
    return apiClient.post("/auth/forgot-password", { email });
  },

  resetPassword(token: string, password: string) {
    return apiClient.post("/auth/reset-password", { token, password });
  },

  getAsanUrl() {
    return apiClient.get<{ authorizationUrl: string; state: string }>(
      "/auth/asan",
    );
  },

  asanCallback(code: string, state: string) {
    return apiClient.get<AuthTokens>(
      `/auth/asan/callback?code=${code}&state=${state}`,
    );
  },

  getMe() {
    return apiClient.get<User>("/users/me");
  },
};
