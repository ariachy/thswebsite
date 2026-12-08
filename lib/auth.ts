import { NextAuthOptions } from 'next-auth';
import { getServerSession } from 'next-auth';
import { getToken } from 'next-auth/jwt';
import { NextRequest } from 'next/server';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/db';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.adminUser.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.active) {
          return null;
        }

        const isValid = await bcrypt.compare(credentials.password, user.password);

        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as any).role,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: '/admin/login',
    error: '/admin/login',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role as string;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

/**
 * Shared auth check for all admin API routes.
 * 
 * Uses getToken (same method as middleware) for reliable auth
 * in both development and production environments.
 * 
 * Usage in route handlers:
 *   export async function GET(request: NextRequest) {
 *     if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
 *     ...
 *   }
 */
export async function checkAuth(request?: NextRequest): Promise<boolean> {
  try {
    // If request is provided, use getToken (most reliable in App Router)
    if (request) {
      return !!(await getAuthToken(request));
    }

    // Fallback: use getServerSession (for server components)
    const session = await getServerSession(authOptions);
    return !!session;
  } catch (error) {
    console.error('Auth check error:', error);
    return false;
  }
}

/**
 * Read the admin's login token straight from the request's session cookie.
 * Tries the __Secure- prefixed cookie first (https), then the plain one
 * (local dev with http).
 */
async function getAuthToken(request: NextRequest) {
  let token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: '__Secure-next-auth.session-token',
  });
  if (!token) {
    token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: 'next-auth.session-token',
    });
  }
  return token;
}

/**
 * The logged-in admin for an API route, in the same shape as
 * getServerSession() ({ user: { id, email, name, role } }), or null.
 *
 * API routes use this instead of getServerSession(): on the production
 * server getServerSession() fails inside route handlers with
 * "`headers` was called outside a request scope" (Nov 2026), while the
 * session cookie can always be read from the request itself.
 */
export async function getSessionFromRequest(request: NextRequest) {
  try {
    const token = await getAuthToken(request);
    if (!token) return null;
    return {
      user: {
        id: (token.id as string) ?? token.sub ?? '',
        email: token.email ?? null,
        name: token.name ?? null,
        role: (token.role as string) ?? undefined,
      },
    };
  } catch (error) {
    console.error('Auth check error:', error);
    return null;
  }
}
