// GET /api/admin/job-applications/cv?id=... : download an applicant's CV (admin only)

import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/auth';
import { isValidId, mimeForStoredName, readCv } from '@/lib/job-applications';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = request.nextUrl.searchParams.get('id');
  if (!isValidId(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const found = await readCv(id);
  if (!found || !found.app.cv) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const ext = found.app.cv.storedName.split('.').pop();
  const safeName = `CV ${found.app.name}`.replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'CV';
  const ascii = safeName.normalize('NFD').replace(/[^\x20-\x7e]/g, '') || 'CV';
  return new NextResponse(new Uint8Array(found.bytes), {
    status: 200,
    headers: {
      'Content-Type': mimeForStoredName(found.app.cv.storedName),
      'Content-Length': String(found.bytes.length),
      'Content-Disposition': `attachment; filename="${ascii}.${ext}"; filename*=UTF-8''${encodeURIComponent(safeName)}.${ext}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
