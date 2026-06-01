const COOKIE_OPTIONS = "path=/;samesite=lax";

function secureSuffix(): string {
  if (typeof window === "undefined") return "";
  return window.location.protocol === "https:" ? ";secure" : "";
}

export const cookieSync = {
  setAuthCookies(accessToken: string, userRole: string): void {
    if (typeof document === "undefined") return;
    const maxAge = 60 * 60 * 24 * 7;
    const secure = secureSuffix();
    document.cookie = `glegal_access_token=${accessToken};${COOKIE_OPTIONS};max-age=${maxAge}${secure}`;
    document.cookie = `glegal_user_role=${userRole};${COOKIE_OPTIONS};max-age=${maxAge}${secure}`;
  },

  clearAuthCookies(): void {
    if (typeof document === "undefined") return;
    document.cookie = `glegal_access_token=;${COOKIE_OPTIONS};max-age=0`;
    document.cookie = `glegal_user_role=;${COOKIE_OPTIONS};max-age=0`;
  },
};
