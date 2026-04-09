/**
 * Next.js Middleware — Server-Side Route Protection
 *
 * Runs on the Edge Runtime for every request to protected routes.
 * Responsibilities:
 * - Verify access token from HTTP-only cookie
 * - Enforce role-based access control (RBAC)
 * - Redirect unauthorized users
 * - Attach user info to request headers for Server Components
 *
 * Note: This middleware provides a fast, server-side layer of protection.
 * Client-side layout guards provide defense-in-depth.
 */

import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import type { AccessTokenPayload, StaffRole } from './src/types/auth.types';

// Encode the secret as Uint8Array for jose (edge-compatible)
const ACCESS_TOKEN_SECRET = new TextEncoder().encode(
  process.env.ACCESS_TOKEN_SECRET || 'development-secret-key'
);

/**
 * Role-to-homepage mapping
 * If user tries to access an unauthorized route, redirect to their role's homepage
 */
const ROLE_HOME_MAP: Record<string, string> = {
  SuperAdmin: '/admin',
  Admin: '/admin',
  Receptionist: '/receptionist',
  Phlebotomy: '/phlebotomy',
};

/**
 * Protected route configuration
 * Maps URL prefixes to allowed staff roles
 */
const PROTECTED_ROUTES: Record<string, StaffRole[]> = {
  '/admin': ['SuperAdmin', 'Admin'],
  '/receptionist': ['SuperAdmin', 'Admin', 'Receptionist'],
  '/phlebotomy': ['SuperAdmin', 'Admin', 'Phlebotomy'],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if this is a protected route
  const matchedPrefix = Object.keys(PROTECTED_ROUTES).find((prefix) => pathname.startsWith(prefix));

  // Not a protected route — allow through
  if (!matchedPrefix) {
    return NextResponse.next();
  }

  // Get the access token from HTTP-only cookie
  const accessToken = request.cookies.get('accessToken')?.value;

  // No token — redirect to login
  if (!accessToken) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  try {
    // Verify the JWT token using jose (edge-compatible)
    const { payload } = await jwtVerify<AccessTokenPayload>(accessToken, ACCESS_TOKEN_SECRET);

    const role = payload.role as StaffRole;
    const allowedRoles = PROTECTED_ROUTES[matchedPrefix];

    // Check if user's role is allowed on this route
    if (!allowedRoles.includes(role)) {
      // Authenticated but wrong role — redirect to their correct home
      const roleHome = ROLE_HOME_MAP[role] || '/';
      return NextResponse.redirect(new URL(roleHome, request.url));
    }

    // User is authorized — attach user info to request headers for Server Components
    const response = NextResponse.next();
    response.headers.set('x-user-id', payload.id);
    response.headers.set('x-user-role', role);
    return response;
  } catch {
    // Token is expired or invalid
    // The client-side axios interceptor will handle refresh
    // But since this is server-side, we must redirect to login
    return NextResponse.redirect(new URL('/', request.url));
  }
}

/**
 * Configure which routes this middleware applies to
 * Matcher patterns for protected routes
 */
export const config = {
  matcher: ['/admin/:path*', '/receptionist/:path*', '/phlebotomy/:path*'],
};
