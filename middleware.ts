import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdminPath, isGuestOnlyPath, isProtectedPath } from "@/src/config/auth-routes";

const AUTH_COOKIE = "fiewin_token";
const ROLE_COOKIE = "fiewin_role";
const ADMIN_VERIFIED_COOKIE = "fiewin_admin_verified";

function hasAuthToken(request: NextRequest): boolean {
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  return typeof token === "string" && token.length > 10;
}

function isAdminAllowed(request: NextRequest): boolean {
  const role = request.cookies.get(ROLE_COOKIE)?.value ?? null;
  const verified = request.cookies.get(ADMIN_VERIFIED_COOKIE)?.value ?? null;
  return role === "admin" && verified === "true";
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authenticated = hasAuthToken(request);

  if (isAdminPath(pathname)) {
    if (!isAdminAllowed(request)) {
      const url = request.nextUrl.clone();
      url.pathname = authenticated ? "/home" : "/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname === "/" && !authenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (pathname === "/" && authenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/home";
    return NextResponse.redirect(url);
  }

  if (isProtectedPath(pathname) && !authenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (isGuestOnlyPath(pathname) && authenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/home";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/admin/:path*",
    "/home",
    "/game",
    "/aviator",
    "/bomb",
    "/dice",
    "/plinko",
    "/wheel",
    "/roulette",
    "/andar-bahar",
    "/teen-patti",
    "/horse-racing",
    "/monopoly",
    "/wallet",
    "/withdraw",
    "/history",
    "/profile/:path*",
    "/settings",
    "/transfer",
    "/add-money",
    "/login",
    "/signup",
  ],
};
