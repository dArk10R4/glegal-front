import { cookieSync } from "./cookie-sync";

let accessToken: string | null = null;

export const tokenManager = {
  getAccessToken(): string | null {
    return accessToken;
  },

  setAccessToken(token: string): void {
    accessToken = token;
  },

  getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("glegal_refresh_token");
  },

  setRefreshToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem("glegal_refresh_token", token);
  },

  setTokens(access: string, refresh: string): void {
    this.setAccessToken(access);
    this.setRefreshToken(refresh);
  },

  clearTokens(): void {
    accessToken = null;
    if (typeof window === "undefined") return;
    localStorage.removeItem("glegal_refresh_token");
    cookieSync.clearAuthCookies();
  },

  hasTokens(): boolean {
    return !!this.getRefreshToken();
  },
};
