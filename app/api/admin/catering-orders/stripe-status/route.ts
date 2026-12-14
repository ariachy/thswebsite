// GET /api/admin/catering-orders/stripe-status
// Whether Stripe is connected (never returns the keys themselves).
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { stripeStatus } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

async function checkAuth(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: request.cookies.has('__Secure-next-auth.session-token')
      ? '__Secure-next-auth.session-token'
      : 'next-auth.session-token',
  });
  return !!token;
}

export async function GET(request: NextRequest) {
  if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json(stripeStatus());
}
