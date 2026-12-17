import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { listCustomers } from '@/lib/data-store';

export async function GET(req: NextRequest) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const customers = await listCustomers();
  return NextResponse.json({ customers });
}
