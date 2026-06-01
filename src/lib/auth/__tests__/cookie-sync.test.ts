import { cookieSync } from "@/lib/auth/cookie-sync";

describe("cookieSync", () => {
  beforeEach(() => {
    document.cookie = "glegal_access_token=;max-age=0";
    document.cookie = "glegal_user_role=;max-age=0";
  });

  it("setAuthCookies sets access token and user role cookies", () => {
    cookieSync.setAuthCookies("test-token", "CLIENT");
    expect(document.cookie).toContain("glegal_access_token=test-token");
    expect(document.cookie).toContain("glegal_user_role=CLIENT");
  });

  it("clearAuthCookies expires both cookies", () => {
    cookieSync.setAuthCookies("token", "LAWYER");
    cookieSync.clearAuthCookies();
    expect(document.cookie).not.toContain("glegal_access_token=token");
    expect(document.cookie).not.toContain("glegal_user_role=LAWYER");
  });
});
