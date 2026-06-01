import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPaths = ["/dashboard", "/lawyer", "/firm"];
const authPaths = ["/login", "/register", "/forgot-password", "/reset-password"];

const roleRedirects: Record<string, string> = {
  CLIENT: "/dashboard",
  LAWYER: "/lawyer",
  FIRM_ADMIN: "/firm",
  ADMIN: "/dashboard",
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("glegal_access_token")?.value;
  const userRole = request.cookies.get("glegal_user_role")?.value;

  const isProtected = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/"),
  );
  const isAuthPage = authPaths.some(
    (path) => pathname === path || pathname.startsWith(path + "/"),
  );

  if (isProtected && !accessToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && accessToken && userRole) {
    const redirectPath = roleRedirects[userRole] || "/dashboard";
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  if (isProtected && userRole) {
    const isClientRoute = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
    const isLawyerRoute = pathname === "/lawyer" || pathname.startsWith("/lawyer/");
    const isFirmRoute = pathname === "/firm" || pathname.startsWith("/firm/");

    if (isClientRoute && userRole !== "CLIENT" && userRole !== "ADMIN") {
      return NextResponse.redirect(
        new URL(roleRedirects[userRole] || "/dashboard", request.url),
      );
    }
    if (isLawyerRoute && userRole !== "LAWYER" && userRole !== "FIRM_ADMIN" && userRole !== "ADMIN") {
      return NextResponse.redirect(
        new URL(roleRedirects[userRole] || "/dashboard", request.url),
      );
    }
    if (isFirmRoute && userRole !== "FIRM_ADMIN" && userRole !== "ADMIN") {
      return NextResponse.redirect(
        new URL(roleRedirects[userRole] || "/dashboard", request.url),
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|api|favicon.ico|images|locales|og).*)",
  ],
};
