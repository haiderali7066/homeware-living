import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { createCategory, listCategories } from '@/lib/data-store';
import { CategoryInputSchema, slugify } from '@/lib/validators';

export async function GET() {
  const categories = await listCategories();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = CategoryInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug = data.slug || slugify(data.name);
    const id = `cat-${slug}-${crypto.randomBytes(2).toString('hex')}`;

    const category = await createCategory({
      id,
      name: data.name,
      slug,
      iconName: data.iconName,
      description: data.description,
      imageUrl: data.imageUrl || '/images/products/prod_ceramic_mug.jpg',
      order: data.order,
    });

    revalidatePath('/', 'layout');
    revalidatePath('/shop');
    return NextResponse.json({ category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
