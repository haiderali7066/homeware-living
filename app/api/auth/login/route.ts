import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  signBearerToken,
  verifyEnvPasscode,
  verifyScryptPasscode,
} from '@/lib/auth';
import { getStaffCredential } from '@/lib/data-store';

const LoginSchema = z.object({
  role: z.enum(['admin', 'manager']).default('admin'),
  email: z.string().trim().email().max(150).optional(),
  passcode: z.string().min(1).max(120),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please provide a valid passcode.' },
        { status: 400 }
      );
    }

    const { role, email, passcode } = parsed.data;
    const envPasscode =
      role === 'admin'
        ? process.env.ADMIN_PASSCODE?.trim()
        : process.env.MANAGER_PASSCODE?.trim();

    if (envPasscode) {
      if (!verifyEnvPasscode(passcode, envPasscode)) {
        return NextResponse.json(
          { error: 'Invalid credentials.' },
          { status: 401 }
        );
      }
      const user = {
        id: `staff-${role}`,
        email:
          email?.toLowerCase() ||
          (role === 'admin'
            ? 'admin@homewareliving.com'
            : 'manager@homewareliving.com'),
        name: role === 'admin' ? 'Store Admin' : 'Store Manager',
        role,
      };
      const token = signBearerToken(user);
      return NextResponse.json({ token, user });
    }

    const cred = await getStaffCredential(role);
    if (!cred) {
      return NextResponse.json(
        { error: 'Staff passcode has not been claimed yet.' },
        { status: 404 }
      );
    }

    if (!verifyScryptPasscode(passcode, cred.salt, cred.passwordHash)) {
      return NextResponse.json(
        { error: 'Invalid credentials.' },
        { status: 401 }
      );
    }

    const user = {
      id: `staff-${role}`,
      email: cred.email,
      name: cred.name,
      role,
    };
    const token = signBearerToken(user);
    return NextResponse.json({ token, user });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
