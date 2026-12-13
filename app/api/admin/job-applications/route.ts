// ============================================
// Admin: job applications from the "Join us" page
//   GET    /api/admin/job-applications          list (expired ones are deleted first)
//   DELETE /api/admin/job-applications?id=...   delete one, with its CV
// The middleware already requires an admin login for /api/admin; the check
// here is a second lock.
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/auth';
import { deleteApplication, isValidId, listApplications, purgeExpired, RETENTION_MONTHS } from '@/lib/job-applications';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    await purgeExpired();
    const applications = await listApplications();
    return NextResponse.json({ applications, retentionMonths: RETENTION_MONTHS });
  } catch (e: any) {
    console.error('[Admin] job applications list failed:', e?.message || e);
    return NextResponse.json({ error: 'Could not read the applications' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = request.nextUrl.searchParams.get('id');
  if (!isValidId(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const ok = await deleteApplication(id);
  return ok ? NextResponse.json({ success: true }) : NextResponse.json({ error: 'Not found' }, { status: 404 });
}
