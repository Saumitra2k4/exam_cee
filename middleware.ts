import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // 1. Get user data from cookies
  const userCookie = request.cookies.get("user")?.value;
  const user = userCookie ? JSON.parse(userCookie) : null;
  const isAuthenticated = !!user;
  const role = user?.role;

  // 2. Define public routes
  const isPublicRoute = [
    "/login",
    "/api/auth/login",
    "/api/auth/callback"
  ].some(path => request.nextUrl.pathname.startsWith(path));

  // 3. Redirect unauthenticated users
  if (!isAuthenticated && !isPublicRoute) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 4. Prevent role mismatch
  if (isAuthenticated && role) {
    const isRolePathValid = request.nextUrl.pathname.startsWith(`/${role}`);

    // Redirect to appropriate dashboard if path doesn't match role
    if (!isRolePathValid && !isPublicRoute) {
      return NextResponse.redirect(new URL(`/${role}/dashboard`, request.url));
    }
  }

  // 5. Allow login page to load for unauthenticated users
  if (request.nextUrl.pathname.startsWith("/login") && !isAuthenticated) {
    return NextResponse.next();
  }

  // 6. Block authenticated users from login page
  if (isAuthenticated && request.nextUrl.pathname.startsWith("/login")) {
    return NextResponse.redirect(new URL(`/${role}/dashboard`, request.url));
  }

  return NextResponse.next();
}