// ============================================
// FILE: middleware.ts
// Updated: Feb 23, 2026
// - PHP apps redirect to trailing slash so
//   Apache/LiteSpeed serves them directly
// - All PHP apps in intl skip list
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './i18n/config';

// PHP apps that live in public_html alongside Next.js
const PHP_APPS = ['/cost-tracker', '/employees_area'];

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
});

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── PHP APP HANDLING ──────────────────────────────
  // Redirect /app-name to /app-name/ so Apache/LiteSpeed
  // enters the directory, reads PassengerEnabled off,
  // and serves PHP instead of Next.js.
  for (const app of PHP_APPS) {
    if (pathname === app) {
      return NextResponse.redirect(new URL(app + '/', request.url), 301);
    }
    // Any path under the PHP app — let it pass through
    if (pathname.startsWith(app + '/')) {
      return NextResponse.next();
    }
  }

  // ── ADMIN AUTH CHECK ──────────────────────────────
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: request.cookies.has('__Secure-next-auth.session-token')
        ? '__Secure-next-auth.session-token'
        : 'next-auth.session-token',
    });

    if (!token) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // ── REDIRECT LOGGED-IN USERS FROM LOGIN PAGE ─────
  if (pathname === '/admin/login') {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: request.cookies.has('__Secure-next-auth.session-token')
        ? '__Secure-next-auth.session-token'
        : 'next-auth.session-token',
    });

    if (token) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
  }

  // ── SKIP INTL FOR ADMIN & API ─────────────────────
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/thehappylinks')
  ) {
    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/((?!_next|_vercel|.*\\..*).*)',
  ],
};
