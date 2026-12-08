// ============================================
// FILE: middleware.ts
// Updated: Mar 1, 2026
// - localePrefix: 'always' (fixes canonical/hreflang SEO)
// - 301 redirects for old PHP pages
// - www → non-www redirect
// - PHP apps redirect to trailing slash so
//   Apache/LiteSpeed serves them directly
// - thehappylinks is a Next.js route (NOT PHP)
// - Rewrite handles LiteSpeed trailing slash
// - /visita serves the Portuguese ad landing page
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './i18n/config';

// PHP apps that live in public_html alongside Next.js
// NOTE: thehappylinks is NOT here — it's a Next.js route
const PHP_APPS = ['/cost-tracker', '/employees_area'];

// Old PHP pages → new Next.js routes (301 permanent redirects)
const PHP_REDIRECTS: Record<string, string> = {
  '/menu.php': '/en/menu',
  '/menu-outside.php': '/en/menu',
  '/concept.php': '/en/concept',
  '/contact-us.php': '/en/contact',
  '/index.php': '/en',
};

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always',  // SEO fix: all locales get prefix, canonical matches URL
});

export async function middleware(request: NextRequest) {
  const { pathname, hostname } = request.nextUrl;

  // ── WWW → NON-WWW REDIRECT ───────────────────────
  // Consolidate domain authority on non-www
  if (hostname === 'www.thehappysalad.com') {
    const newUrl = new URL(request.url);
    newUrl.hostname = 'thehappysalad.com';
    return NextResponse.redirect(newUrl, 301);
  }

  // ── OLD PHP PAGE REDIRECTS ────────────────────────
  // 301 redirect old indexed PHP pages to new Next.js routes
  const phpRedirect = PHP_REDIRECTS[pathname.toLowerCase()];
  if (phpRedirect) {
    return NextResponse.redirect(new URL(phpRedirect, request.url), 301);
  }

  // ── AD LANDING PAGE (PORTUGUESE) ──────────────────
  // /visita is the address used in the Portuguese ads. The page itself
  // lives at app/[locale]/visit, so serve that page in Portuguese while
  // the visitor keeps seeing /visita. Ad parameters stay in the address.
  if (pathname === '/visita' || pathname === '/visita/') {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('X-NEXT-INTL-LOCALE', 'pt');
    const target = new URL('/pt/visit', request.url);
    target.search = request.nextUrl.search;
    return NextResponse.rewrite(target, { request: { headers: requestHeaders } });
  }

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

  // ── THEHAPPYLINKS TRAILING SLASH FIX ──────────────
  // LiteSpeed adds trailing slash because app/thehappylinks
  // exists as a physical directory. Rewrite internally
  // (not redirect) to break the 301 ↔ 308 loop.
  if (pathname === '/thehappylinks/') {
    return NextResponse.rewrite(new URL('/thehappylinks', request.url));
  }

  // ── REVIEW PAGE TRAILING SLASH FIX ────────────────
  // Same LiteSpeed issue for the app/review directory.
  if (pathname === '/review/') {
    return NextResponse.rewrite(new URL('/review', request.url));
  }
  if (pathname === '/review/display/') {
    return NextResponse.rewrite(new URL('/review/display', request.url));
  }

  // ── ADMIN API LOGIN CHECK ─────────────────────────
  // Every /api/admin/... address needs a logged-in admin. Checked here,
  // in one place, so no admin endpoint can be left open by mistake
  // (menu items, categories, allergens and dietary tags had no check
  // of their own). Public pages never call these addresses.
  if (pathname.startsWith('/api/admin')) {
    const apiToken = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: request.cookies.has('__Secure-next-auth.session-token')
        ? '__Secure-next-auth.session-token'
        : 'next-auth.session-token',
    });
    if (!apiToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.next();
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

  // ── SKIP INTL FOR ADMIN, API, THEHAPPYLINKS & REVIEW ─
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/thehappylinks') ||
    pathname.startsWith('/review')
  ) {
    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/((?!_next|_vercel|.*\\..*).*)',
    // Admin API addresses always pass through the login check above,
    // including any that contain a dot
    '/api/admin/:path*',
  ],
};
