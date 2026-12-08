import NextAuth from 'next-auth';
import { NextRequest } from 'next/server';
import { authOptions } from '@/lib/auth';

// NextAuth's App Router handler reads the request through next/headers.
// On the production server that fails inside API routes with
// "`headers` was called outside a request scope" (Nov 2026), which broke
// /api/auth/session and the admin sidebar. NextAuth's Pages-style handler
// takes a plain request object instead, so we build one from the incoming
// request, let NextAuth answer into a small stand-in response, and return it.

type Reply = {
  status: number;
  headers: Headers;
  cookies: string[];
  body: string | null;
};

function createResponseRecorder(reply: Reply) {
  const res = {
    status(code: number) {
      reply.status = code;
      return res;
    },
    setHeader(key: string, value: string | string[]) {
      if (key.toLowerCase() === 'set-cookie') {
        reply.cookies = Array.isArray(value) ? [...value] : [value];
      } else {
        reply.headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
      }
      return res;
    },
    getHeader(key: string) {
      if (key.toLowerCase() === 'set-cookie') return [...reply.cookies];
      return reply.headers.get(key) ?? undefined;
    },
    end() {
      return res;
    },
    json(data: unknown) {
      reply.headers.set('Content-Type', 'application/json');
      reply.body = JSON.stringify(data);
      return res;
    },
    send(data: unknown) {
      if (typeof data === 'string') {
        reply.body = data;
      } else if (data !== undefined && data !== null) {
        if (!reply.headers.has('Content-Type')) reply.headers.set('Content-Type', 'application/json');
        reply.body = JSON.stringify(data);
      }
      return res;
    },
  };
  return res;
}

async function readBody(request: NextRequest): Promise<Record<string, unknown> | undefined> {
  if (request.method !== 'POST') return undefined;
  const type = request.headers.get('content-type') || '';
  try {
    if (type.includes('application/json')) return await request.json();
    if (type.includes('multipart/form-data')) {
      return Object.fromEntries(await request.formData());
    }
    // next-auth/react sends application/x-www-form-urlencoded
    return Object.fromEntries(new URLSearchParams(await request.text()));
  } catch {
    return {};
  }
}

async function handler(request: NextRequest, context: { params: { nextauth: string[] } }) {
  const query: Record<string, string | string[]> = Object.fromEntries(request.nextUrl.searchParams);
  query.nextauth = context.params.nextauth;

  const req = {
    query,
    body: await readBody(request),
    cookies: Object.fromEntries(request.cookies.getAll().map((c) => [c.name, c.value])),
    headers: Object.fromEntries(request.headers),
    method: request.method,
  };

  const reply: Reply = { status: 200, headers: new Headers(), cookies: [], body: null };
  const res = createResponseRecorder(reply);

  // Three arguments (req, res, options) selects NextAuth's Pages-style handler
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await NextAuth(req as any, res as any, authOptions);

  const response = new Response(reply.body, { status: reply.status, headers: reply.headers });
  reply.cookies.forEach((cookie) => response.headers.append('Set-Cookie', cookie));
  return response;
}

export { handler as GET, handler as POST };
