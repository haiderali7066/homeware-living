import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  signBearerToken,
  verifyEnvPasscode,
  verifyScryptPasscode,
} from '@/lib/auth';
import { getStaffCredential } from '@/lib/data-store';

const LoginSchema = z.object({
  email: z.string().trim().email().max(150),
  passcode: z.string().min(1).max(120),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid email and passcode.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const passcode = parsed.data.passcode;

    const envAdminPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envManagerPasscode = process.env.MANAGER_PASSCODE?.trim();

    const [adminCred, managerCred] = await Promise.all([
      envAdminPasscode ? Promise.resolve(null) : getStaffCredential('admin'),
      envManagerPasscode ? Promise.resolve(null) : getStaffCredential('manager'),
    ]);

    const anyConfigured = Boolean(
      envAdminPasscode || envManagerPasscode || adminCred || managerCred
    );
    if (!anyConfigured) {
      return NextResponse.json(
        { error: 'Staff access has not been set up yet.' },
        { status: 404 }
      );
    }

    // 1. Check exact saved-account email matches (when not overridden by env)
    if (adminCred && adminCred.email.toLowerCase() === email) {
      if (verifyScryptPasscode(passcode, adminCred.salt, adminCred.passwordHash)) {
        const user = {
          id: 'staff-admin',
          email: adminCred.email,
          name: adminCred.name,
          role: 'admin' as const,
        };
        return NextResponse.json({ token: signBearerToken(user), user });
      }
      return NextResponse.json(
        { error: 'Invalid email or passcode.' },
        { status: 401 }
      );
    }

    if (managerCred && managerCred.email.toLowerCase() === email) {
      if (
        verifyScryptPasscode(passcode, managerCred.salt, managerCred.passwordHash)
      ) {
        const user = {
          id: 'staff-manager',
          email: managerCred.email,
          name: managerCred.name,
          role: 'manager' as const,
        };
        return NextResponse.json({ token: signBearerToken(user), user });
      }
      return NextResponse.json(
        { error: 'Invalid email or passcode.' },
        { status: 401 }
      );
    }

    // 2. Check environment-configured passcodes (always override claimed hashes)
    const envAdminMatch = envAdminPasscode
      ? verifyEnvPasscode(passcode, envAdminPasscode)
      : false;
    const envManagerMatch = envManagerPasscode
      ? verifyEnvPasscode(passcode, envManagerPasscode)
      : false;

    if (envAdminMatch) {
      const user = {
        id: 'staff-admin',
        email,
        name: 'Store Admin',
        role: 'admin' as const,
      };
      return NextResponse.json({ token: signBearerToken(user), user });
    }

    if (envManagerMatch) {
      const user = {
        id: 'staff-manager',
        email,
        name: 'Store Manager',
        role: 'manager' as const,
      };
      return NextResponse.json({ token: signBearerToken(user), user });
    }

    return NextResponse.json(
      { error: 'Invalid email or passcode.' },
      { status: 401 }
    );
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
