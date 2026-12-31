import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { getStoreSettings, updateStoreSettings } from '@/lib/data-store';
import { StoreSettingsUpdateSchema } from '@/lib/validators';

export async function GET() {
  const settings = await getStoreSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = StoreSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid settings payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Enforce Admin-only restriction on payment, delivery fee, and store config fields
    const adminOnlyFields = [
      'deliveryFee',
      'freeDeliveryThreshold',
      'codEnabled',
      'safepayEnabled',
      'safepayMode',
      'easypaisaEnabled',
      'easypaisaAccountTitle',
      'easypaisaAccountNumber',
      'jazzcashEnabled',
      'jazzcashAccountTitle',
      'jazzcashAccountNumber',
      'bankTransferEnabled',
      'bankName',
      'bankAccountTitle',
      'bankAccountNumber',
      'bankIban',
      'storeName',
      'tagline',
      'whatsappNumber',
      'supportEmail',
      'shipperAddress',
      'defaultCourierName',
    ] as const;

    const touchesAdminField = adminOnlyFields.some(
      (field) => data[field] !== undefined
    );
    if (touchesAdminField && auth.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Only Admin users may modify payment or store settings.' },
        { status: 403 }
      );
    }

    const settings = await updateStoreSettings(data);
    revalidatePath('/', 'layout');
    revalidatePath('/contact');
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
