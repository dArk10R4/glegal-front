vi.mock("@/lib/api/client", () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
  },
}));

vi.mock("@/lib/auth/token-manager", () => ({
  tokenManager: {
    getRefreshToken: vi.fn(() => "refresh-token"),
  },
}));

import apiClient from "@/lib/api/client";
import { authApi } from "@/lib/api/auth";

describe("authApi", () => {
  it("login calls POST /auth/login", () => {
    const data = { email: "user@example.com", password: "pass123" };
    authApi.login(data);
    expect(apiClient.post).toHaveBeenCalledWith("/auth/login", data);
  });

  it("register calls POST /auth/register", () => {
    const data = {
      email: "user@example.com",
      name: "User",
      password: "pass123",
    };
    authApi.register(data);
    expect(apiClient.post).toHaveBeenCalledWith("/auth/register", data);
  });

  it("refresh calls POST /auth/refresh with refreshToken", () => {
    authApi.refresh("rt-123");
    expect(apiClient.post).toHaveBeenCalledWith("/auth/refresh", {
      refreshToken: "rt-123",
    });
  });

  it("logout calls POST /auth/logout with refreshToken from tokenManager", () => {
    authApi.logout();
    expect(apiClient.post).toHaveBeenCalledWith("/auth/logout", {
      refreshToken: "refresh-token",
    });
  });

  it("verifyEmail calls GET /auth/verify-email/:token", () => {
    authApi.verifyEmail("verify-token");
    expect(apiClient.get).toHaveBeenCalledWith(
      "/auth/verify-email/verify-token",
    );
  });

  it("forgotPassword calls POST /auth/forgot-password", () => {
    authApi.forgotPassword("user@example.com");
    expect(apiClient.post).toHaveBeenCalledWith("/auth/forgot-password", {
      email: "user@example.com",
    });
  });

  it("resetPassword calls POST /auth/reset-password", () => {
    authApi.resetPassword("token-123", "newpass");
    expect(apiClient.post).toHaveBeenCalledWith("/auth/reset-password", {
      token: "token-123",
      password: "newpass",
    });
  });

  it("getMe calls GET /users/me", () => {
    authApi.getMe();
    expect(apiClient.get).toHaveBeenCalledWith("/users/me");
  });

  it("getAsanUrl calls GET /auth/asan", () => {
    authApi.getAsanUrl();
    expect(apiClient.get).toHaveBeenCalledWith("/auth/asan");
  });

  it("asanCallback calls GET with query params", () => {
    authApi.asanCallback("code-123", "state-456");
    expect(apiClient.get).toHaveBeenCalledWith(
      "/auth/asan/callback?code=code-123&state=state-456",
    );
  });
});
