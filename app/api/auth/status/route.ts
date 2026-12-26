import { NextResponse } from 'next/server';
import { getStaffCredential } from '@/lib/data-store';
import { isMongoConfigured } from '@/lib/db';

export async function GET() {
  const [adminCred, managerCred] = await Promise.all([
    getStaffCredential('admin'),
    getStaffCredential('manager'),
  ]);

  const adminEnvConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
  const managerEnvConfigured = Boolean(process.env.MANAGER_PASSCODE?.trim());

  const adminConfigured = adminEnvConfigured || Boolean(adminCred);
  const managerConfigured = managerEnvConfigured || Boolean(managerCred);

  return NextResponse.json({
    configured: adminConfigured || managerConfigured,
    adminConfigured,
    managerConfigured,
    adminEnvControlled: adminEnvConfigured,
    managerEnvControlled: managerEnvConfigured,
    mongoConnected: isMongoConfigured(),
    cloudinaryConfigured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ),
    safepayConfigured: Boolean(process.env.SAFEPAY_API_KEY),
  });
}
