import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { hashPasscode, signBearerToken } from '@/lib/auth';
import { getStaffCredential, saveStaffCredential } from '@/lib/data-store';

const ClaimSchema = z.object({
  role: z.enum(['admin', 'manager']).default('admin'),
  email: z.string().trim().email().max(150),
  name: z.string().trim().min(2).max(80),
  passcode: z.string().min(6).max(120),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ClaimSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input. Passcode must be at least 6 characters.' },
        { status: 400 }
      );
    }

    const { role, email, name, passcode } = parsed.data;
    const envPasscode =
      role === 'admin'
        ? process.env.ADMIN_PASSCODE?.trim()
        : process.env.MANAGER_PASSCODE?.trim();

    if (envPasscode) {
      return NextResponse.json(
        { error: 'Passcode is controlled by environment configuration.' },
        { status: 409 }
      );
    }

    const existing = await getStaffCredential(role);
    if (existing) {
      return NextResponse.json(
        { error: `${role} account has already been claimed.` },
        { status: 409 }
      );
    }

    const { salt, hash } = hashPasscode(passcode);
    const saved = await saveStaffCredential({
      role,
      email: email.toLowerCase(),
      name,
      passwordHash: hash,
      salt,
    });

    if (!saved) {
      return NextResponse.json(
        { error: 'Account was claimed concurrently.' },
        { status: 409 }
      );
    }

    const user = {
      id: `staff-${role}`,
      email: email.toLowerCase(),
      name,
      role,
    };
    const token = signBearerToken(user);

    return NextResponse.json({ token, user }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
