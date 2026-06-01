import type { User } from "@/types";

vi.mock("@/lib/api/auth", () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
    logout: vi.fn(),
    getMe: vi.fn(),
  },
}));

vi.mock("@/lib/auth/token-manager", () => ({
  tokenManager: {
    setTokens: vi.fn(),
    clearTokens: vi.fn(),
    hasTokens: vi.fn(),
    getRefreshToken: vi.fn(),
    getAccessToken: vi.fn(),
  },
}));

vi.mock("@/lib/auth/cookie-sync", () => ({
  cookieSync: {
    setAuthCookies: vi.fn(),
    clearAuthCookies: vi.fn(),
  },
}));

import { useAuthStore } from "@/stores/auth-store";
import { authApi } from "@/lib/api/auth";
import { tokenManager } from "@/lib/auth/token-manager";
import { cookieSync } from "@/lib/auth/cookie-sync";

const getState = () => useAuthStore.getState();

const mockUser: User = {
  id: "user-1",
  email: "test@example.com",
  name: "Test User",
  role: "CLIENT",
} as User;

beforeEach(() => {
  useAuthStore.setState({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });
});

describe("auth-store", () => {
  describe("setUser", () => {
    it("sets user and isAuthenticated to true", () => {
      getState().setUser(mockUser);
      expect(getState().user).toEqual(mockUser);
      expect(getState().isAuthenticated).toBe(true);
      expect(getState().isLoading).toBe(false);
    });

    it("sets isAuthenticated to false when user is null", () => {
      getState().setUser(null);
      expect(getState().user).toBeNull();
      expect(getState().isAuthenticated).toBe(false);
    });
  });

  describe("login", () => {
    it("calls API, sets tokens, fetches user, sets cookies", async () => {
      vi.mocked(authApi.login).mockResolvedValue({
        data: { accessToken: "at", refreshToken: "rt" },
      } as never);
      vi.mocked(authApi.getMe).mockResolvedValue({
        data: mockUser,
      } as never);

      await getState().login("test@example.com", "password123");

      expect(authApi.login).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
      expect(tokenManager.setTokens).toHaveBeenCalledWith("at", "rt");
      expect(authApi.getMe).toHaveBeenCalled();
      expect(cookieSync.setAuthCookies).toHaveBeenCalledWith(
        "at",
        mockUser.role,
      );
      expect(getState().isAuthenticated).toBe(true);
      expect(getState().user).toEqual(mockUser);
    });

    it("propagates error on failure", async () => {
      vi.mocked(authApi.login).mockRejectedValue(new Error("Invalid creds"));
      await expect(
        getState().login("bad@example.com", "wrong"),
      ).rejects.toThrow("Invalid creds");
    });
  });

  describe("register", () => {
    it("calls API, sets tokens, fetches user", async () => {
      vi.mocked(authApi.register).mockResolvedValue({
        data: { accessToken: "at", refreshToken: "rt" },
      } as never);
      vi.mocked(authApi.getMe).mockResolvedValue({
        data: mockUser,
      } as never);

      await getState().register({
        email: "new@example.com",
        name: "New User",
        password: "password123",
      });

      expect(authApi.register).toHaveBeenCalled();
      expect(tokenManager.setTokens).toHaveBeenCalledWith("at", "rt");
      expect(getState().isAuthenticated).toBe(true);
    });
  });

  describe("logout", () => {
    it("clears tokens and resets state", async () => {
      getState().setUser(mockUser);
      vi.mocked(authApi.logout).mockResolvedValue({} as never);

      await getState().logout();

      expect(tokenManager.clearTokens).toHaveBeenCalled();
      expect(getState().user).toBeNull();
      expect(getState().isAuthenticated).toBe(false);
    });

    it("ignores API errors during logout", async () => {
      vi.mocked(authApi.logout).mockRejectedValue(new Error("Network error"));
      await getState().logout();
      expect(tokenManager.clearTokens).toHaveBeenCalled();
      expect(getState().isAuthenticated).toBe(false);
    });
  });

  describe("hydrate", () => {
    it("sets isLoading false when no tokens", async () => {
      vi.mocked(tokenManager.hasTokens).mockReturnValue(false);
      await getState().hydrate();
      expect(getState().isLoading).toBe(false);
      expect(getState().isAuthenticated).toBe(false);
    });

    it("refreshes tokens and loads user when tokens exist", async () => {
      vi.mocked(tokenManager.hasTokens).mockReturnValue(true);
      vi.mocked(tokenManager.getRefreshToken).mockReturnValue("rt");
      vi.mocked(tokenManager.getAccessToken).mockReturnValue("new-at");
      vi.mocked(authApi.refresh).mockResolvedValue({
        data: { accessToken: "new-at", refreshToken: "new-rt" },
      } as never);
      vi.mocked(authApi.getMe).mockResolvedValue({
        data: mockUser,
      } as never);

      await getState().hydrate();

      expect(authApi.refresh).toHaveBeenCalledWith("rt");
      expect(tokenManager.setTokens).toHaveBeenCalledWith("new-at", "new-rt");
      expect(getState().isAuthenticated).toBe(true);
      expect(getState().user).toEqual(mockUser);
    });

    it("clears tokens on refresh failure", async () => {
      vi.mocked(tokenManager.hasTokens).mockReturnValue(true);
      vi.mocked(tokenManager.getRefreshToken).mockReturnValue("expired-rt");
      vi.mocked(authApi.refresh).mockRejectedValue(new Error("Token expired"));

      await getState().hydrate();

      expect(tokenManager.clearTokens).toHaveBeenCalled();
      expect(getState().isAuthenticated).toBe(false);
      expect(getState().isLoading).toBe(false);
    });
  });
});
