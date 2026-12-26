import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { hashPasscode, requireStaff } from '@/lib/auth';
import { getStaffCredential, upsertStaffCredential } from '@/lib/data-store';

const ManagerInputSchema = z.object({
  email: z.string().trim().email().max(150),
  name: z.string().trim().min(2).max(80),
  passcode: z.string().min(6).max(120),
});

export async function GET(req: NextRequest) {
  const auth = requireStaff(req, ['admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const envControlled = Boolean(process.env.MANAGER_PASSCODE?.trim());
  const cred = await getStaffCredential('manager');

  return NextResponse.json({
    configured: envControlled || Boolean(cred),
    envControlled,
    email: cred?.email || '',
    name: cred?.name || '',
  });
}

export async function POST(req: NextRequest) {
  const auth = requireStaff(req, ['admin']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  if (process.env.MANAGER_PASSCODE?.trim()) {
    return NextResponse.json(
      { error: 'Manager passcode is controlled by environment configuration.' },
      { status: 409 }
    );
  }

  try {
    const body = await req.json();
    const parsed = ManagerInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please provide a valid email, name, and passcode (min 6 characters).' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const adminCred = await getStaffCredential('admin');
    if (adminCred && adminCred.email.toLowerCase() === email) {
      return NextResponse.json(
        { error: 'Manager email must be different from the Admin email.' },
        { status: 400 }
      );
    }

    const { salt, hash } = hashPasscode(parsed.data.passcode);
    await upsertStaffCredential({
      role: 'manager',
      email,
      name: parsed.data.name,
      passwordHash: hash,
      salt,
    });

    return NextResponse.json({
      ok: true,
      manager: { email, name: parsed.data.name },
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
