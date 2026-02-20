import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from './i18n/config';

// Create the intl middleware
const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
});

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if it's an admin route (but not login)
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    // Check for authentication with explicit cookie name
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: request.cookies.has('__Secure-next-auth.session-token')
  ? '__Secure-next-auth.session-token'
  : 'next-auth.session-token',
    });

    // If not authenticated, redirect to login
    if (!token) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // If it's the login page and user is already authenticated, redirect to admin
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

  // Skip intl middleware for admin and API routes
  if (pathname.startsWith('/admin') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  // Apply intl middleware for public routes
  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except for static files
  matcher: [
    '/((?!_next|_vercel|.*\\..*).*)',
  ],
};
