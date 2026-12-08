import { NextRequest, NextResponse } from "next/server";

/**
 * Protected routes yang memerlukan autentikasi
 * Audit 496 #130: Deep link protection for /profile and other protected routes
 * - User without session trying to access /profile → redirected to /login?next=/profile
 * - After login, safe redirect back to /profile via getSafeRedirectPath()
 */
const PROTECTED_ROUTES = [
  "/dashboard",
  "/contracts",
  "/documents",
  "/statistics",
  "/admin",
  "/profile", // Deep link protected - must have valid session
];

/**
 * Routes publik yang tidak perlu proteksi
 */
const PUBLIC_ROUTES = ["/login", "/"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Cek apakah route memerlukan proteksi
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  // Jika bukan protected route, lanjut
  if (!isProtectedRoute) {
    return NextResponse.next();
  }

  // Cek session cookie
  const sessionCookie = request.cookies.get("saga_session");

  // Jika tidak ada session dan route terproteksi, redirect ke login
  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    // Simpan deep link sebagai ?next= untuk redirect setelah login
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Session ada, lanjut ke halaman
  return NextResponse.next();
}

/**
 * Config matcher untuk middleware
 * Jalankan middleware untuk semua route kecuali static files
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
