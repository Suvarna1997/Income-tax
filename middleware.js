import { NextResponse } from "next/server";

const PROTECTED = ["/dashboard", "/upload", "/tax-calculator", "/investments", "/pf", "/profile"];
const AUTH_PAGES = ["/login", "/register"];
const COOKIE_NAME = "taxwise_token";

export function middleware(req) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;

  if (PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  if (AUTH_PAGES.includes(pathname) && token) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/upload/:path*", "/tax-calculator/:path*", "/investments/:path*", "/pf/:path*", "/profile/:path*", "/login", "/register"],
};
