import { create } from "zustand";
import type { User } from "@/types";
import { tokenManager } from "@/lib/auth/token-manager";
import { cookieSync } from "@/lib/auth/cookie-sync";
import { authApi } from "@/lib/api/auth";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    name: string;
    password: string;
    phone?: string;
    role?: "CLIENT" | "LAWYER";
  }) => Promise<void>;
  loginWithTokens: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) =>
    set({ user, isAuthenticated: !!user, isLoading: false }),

  login: async (email, password) => {
    const { data } = await authApi.login({ email, password });
    tokenManager.setTokens(data.accessToken, data.refreshToken);
    const { data: user } = await authApi.getMe();
    cookieSync.setAuthCookies(data.accessToken, user.role);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  register: async (registerData) => {
    const { data } = await authApi.register(registerData);
    tokenManager.setTokens(data.accessToken, data.refreshToken);
    const { data: user } = await authApi.getMe();
    cookieSync.setAuthCookies(data.accessToken, user.role);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  loginWithTokens: async (accessToken, refreshToken) => {
    tokenManager.setTokens(accessToken, refreshToken);
    const { data: user } = await authApi.getMe();
    cookieSync.setAuthCookies(accessToken, user.role);
    set({ user, isAuthenticated: true, isLoading: false });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore logout errors
    }
    tokenManager.clearTokens();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  hydrate: async () => {
    if (!tokenManager.hasTokens()) {
      set({ isLoading: false });
      return;
    }
    try {
      const refreshToken = tokenManager.getRefreshToken();
      if (refreshToken) {
        const { data } = await authApi.refresh(refreshToken);
        tokenManager.setTokens(data.accessToken, data.refreshToken);
      }
      const { data: user } = await authApi.getMe();
      cookieSync.setAuthCookies(
        tokenManager.getAccessToken()!,
        user.role,
      );
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      tokenManager.clearTokens();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
