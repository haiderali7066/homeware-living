import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { createInquiry, listInquiries } from '@/lib/data-store';
import { InquiryCreateSchema } from '@/lib/validators';

export async function GET(req: NextRequest) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const inquiries = await listInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = InquiryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please complete all required fields.' },
        { status: 400 }
      );
    }

    const inquiry = await createInquiry({
      id: `inq-${crypto.randomBytes(4).toString('hex')}`,
      fullName: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      orderNumber: parsed.data.orderNumber,
      message: parsed.data.message,
      status: 'Open',
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
