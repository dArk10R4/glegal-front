vi.mock("@/lib/auth/cookie-sync", () => ({
  cookieSync: {
    clearAuthCookies: vi.fn(),
    setAuthCookies: vi.fn(),
  },
}));

describe("tokenManager", () => {
  let tokenManager: typeof import("@/lib/auth/token-manager").tokenManager;

  beforeEach(async () => {
    vi.resetModules();
    const mod = await import("@/lib/auth/token-manager");
    tokenManager = mod.tokenManager;
  });

  it("getAccessToken returns null initially", () => {
    expect(tokenManager.getAccessToken()).toBeNull();
  });

  it("setAccessToken then getAccessToken returns the token", () => {
    tokenManager.setAccessToken("my-token");
    expect(tokenManager.getAccessToken()).toBe("my-token");
  });

  it("getRefreshToken reads from localStorage", () => {
    localStorage.setItem("glegal_refresh_token", "refresh-123");
    expect(tokenManager.getRefreshToken()).toBe("refresh-123");
  });

  it("setRefreshToken writes to localStorage", () => {
    tokenManager.setRefreshToken("new-refresh");
    expect(localStorage.setItem).toHaveBeenCalledWith(
      "glegal_refresh_token",
      "new-refresh",
    );
  });

  it("setTokens sets both access and refresh", () => {
    tokenManager.setTokens("at", "rt");
    expect(tokenManager.getAccessToken()).toBe("at");
    expect(localStorage.setItem).toHaveBeenCalledWith(
      "glegal_refresh_token",
      "rt",
    );
  });

  it("clearTokens clears access, removes from localStorage, calls cookieSync", async () => {
    const { cookieSync: cs } = await import("@/lib/auth/cookie-sync");
    tokenManager.setAccessToken("old-token");
    tokenManager.clearTokens();
    expect(tokenManager.getAccessToken()).toBeNull();
    expect(localStorage.removeItem).toHaveBeenCalledWith(
      "glegal_refresh_token",
    );
    expect(cs.clearAuthCookies).toHaveBeenCalled();
  });

  it("hasTokens returns true when refresh token exists", () => {
    localStorage.setItem("glegal_refresh_token", "exists");
    expect(tokenManager.hasTokens()).toBe(true);
  });

  it("hasTokens returns false when no refresh token", () => {
    expect(tokenManager.hasTokens()).toBe(false);
  });
});
