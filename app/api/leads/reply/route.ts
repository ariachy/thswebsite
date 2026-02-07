import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/db';
import { sendAdminReply } from '@/lib/email';

async function checkAuth(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: 'next-auth.session-token',
  });
  return !!token;
}

// ============================================
// GET — Fetch reply history for a lead
// /api/admin/leads/reply?id=xxx&type=contact
// ============================================

export async function GET(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const leadId = searchParams.get('id');
    const leadType = searchParams.get('type');

    if (!leadId || !leadType) {
      return NextResponse.json(
        { error: 'Missing required params: id, type' },
        { status: 400 }
      );
    }

    const replies = await prisma.leadReply.findMany({
      where: { leadId, leadType },
      orderBy: { sentAt: 'asc' },
    });

    return NextResponse.json({ replies });
  } catch (error: any) {
    console.error('[API] GET /api/admin/leads/reply error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// ============================================
// POST — Send reply + save to LeadReply
// ============================================

export async function POST(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, type, subject, message } = body;

    if (!id || !type || !message) {
      return NextResponse.json(
        { error: 'Missing required fields: id, type, message' },
        { status: 400 }
      );
    }

    if (!['contact', 'catering'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type. Must be "contact" or "catering"' },
        { status: 400 }
      );
    }

    // Fetch the lead to get customer email
    let lead: any;
    if (type === 'contact') {
      lead = await prisma.contactMessage.findUnique({ where: { id } });
    } else {
      lead = await prisma.cateringLead.findUnique({ where: { id } });
    }

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    // Send the email
    const emailSubject = subject || `Re: ${type === 'contact' ? (lead.subject || 'Your message') : 'Your catering inquiry'} — The Happy Salad`;
    const sentVia = type === 'catering' ? 'catering' : 'info';

    const sent = await sendAdminReply({
      to: lead.email,
      toName: lead.name,
      subject: emailSubject,
      message,
      type,
    });

    if (!sent) {
      return NextResponse.json(
        { error: 'Failed to send email. Check SMTP settings.' },
        { status: 500 }
      );
    }

    // Save reply to LeadReply model
    const reply = await prisma.leadReply.create({
      data: {
        leadId: id,
        leadType: type,
        subject: emailSubject,
        message,
        sentVia,
      },
    });

    // Also update the lead's notes for backwards compatibility
    const timestamp = new Date().toLocaleString('en-GB', {
      timeZone: 'Europe/Lisbon',
      dateStyle: 'short',
      timeStyle: 'short',
    });
    const replyLog = `[${timestamp}] Reply sent via ${sentVia}@:\nSubject: ${emailSubject}\n${message}`;
    const existingNotes = lead.notes || '';
    const updatedNotes = existingNotes
      ? `${existingNotes}\n\n---\n\n${replyLog}`
      : replyLog;

    // Update the lead
    if (type === 'contact') {
      await prisma.contactMessage.update({
        where: { id },
        data: {
          notes: updatedNotes,
          read: true,
        },
      });
    } else {
      await prisma.cateringLead.update({
        where: { id },
        data: {
          notes: updatedNotes,
          read: true,
          status: lead.status === 'new' ? 'contacted' : lead.status,
        },
      });
    }

    return NextResponse.json({ success: true, reply });
  } catch (error: any) {
    console.error('[API] POST /api/admin/leads/reply error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
