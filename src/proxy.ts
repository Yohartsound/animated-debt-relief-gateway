import { NextResponse, type NextRequest } from "next/server";

const customerProtected = [
  "/dashboard",
  "/documents",
  "/cases",
  "/letters",
  "/assistant",
  "/timeline",
  "/settings",
  "/onboarding",
];

const adminProtected = ["/admin"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("aga_session")?.value;

  const needsCustomer = customerProtected.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  const needsAdmin = adminProtected.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );

  if ((needsCustomer || needsAdmin) && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/documents/:path*",
    "/cases/:path*",
    "/letters/:path*",
    "/assistant/:path*",
    "/timeline/:path*",
    "/settings/:path*",
    "/onboarding/:path*",
    "/admin/:path*",
  ],
};
