import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import type { StaffRole, StaffUser } from './types';

declare global {
  var __sessionSigningKey: string | undefined;
}

function getSigningKey(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  const secretSeed = [
    process.env.MONGODB_URI,
    process.env.SAFEPAY_SECRET_KEY,
    process.env.CLOUDINARY_API_SECRET,
    process.env.ADMIN_PASSCODE,
  ]
    .filter(Boolean)
    .join('|');
  if (secretSeed) {
    return crypto
      .createHash('sha256')
      .update(`hwl-session:${secretSeed}`)
      .digest('hex');
  }
  if (!globalThis.__sessionSigningKey) {
    globalThis.__sessionSigningKey = crypto.randomBytes(32).toString('hex');
  }
  return globalThis.__sessionSigningKey;
}

export function hashPasscode(passcode: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyScryptPasscode(
  passcode: string,
  salt: string,
  expectedHash: string
): boolean {
  const derived = crypto.scryptSync(passcode, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

export function verifyEnvPasscode(input: string, expectedEnvValue: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expectedEnvValue).digest();
  return crypto.timingSafeEqual(a, b);
}

interface TokenPayload extends StaffUser {
  exp: number;
}

export function signBearerToken(user: StaffUser): string {
  const payload: TokenPayload = {
    ...user,
    exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyTokenString(token: string): StaffUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningKey())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    if (parsed.role !== 'admin' && parsed.role !== 'manager') return null;
    return {
      id: parsed.id,
      email: parsed.email,
      name: parsed.name,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

export function getStaffFromRequest(req: NextRequest): StaffUser | null {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  return verifyTokenString(token);
}

export function requireStaff(
  req: NextRequest,
  allowedRoles: StaffRole[] = ['admin', 'manager']
): { user: StaffUser } | { error: string; status: 401 | 403 } {
  const user = getStaffFromRequest(req);
  if (!user) {
    return { error: 'Authentication required', status: 401 };
  }
  if (!allowedRoles.includes(user.role)) {
    return { error: 'Insufficient role permissions', status: 403 };
  }
  return { user };
}

export function signSafepaySession(orderNumber: string, amount: number): string {
  const secret = process.env.SAFEPAY_SECRET_KEY?.trim() || getSigningKey();
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderNumber}:${Math.round(amount)}`)
    .digest('hex');
}

export function verifySafepaySignature(
  orderNumber: string,
  amount: number,
  signature: string
): boolean {
  const expected = signSafepaySession(orderNumber, amount);
  const a = Buffer.from(signature, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
