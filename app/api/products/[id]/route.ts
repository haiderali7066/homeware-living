import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';
import {
  deleteProduct,
  getProductByIdOrSlug,
  updateProduct,
} from '@/lib/data-store';
import { ProductInputSchema, slugify } from '@/lib/validators';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await getProductByIdOrSlug(id);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = ProductInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updates = { ...parsed.data };
    if (updates.category && !updates.categorySlug) {
      updates.categorySlug = slugify(updates.category);
    }

    const product = await updateProduct(id, updates);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath(`/product/${product.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const deleted = await deleteProduct(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }
  revalidatePath('/');
  revalidatePath('/shop');
  revalidatePath('/sitemap.xml');
  return NextResponse.json({ ok: true });
}
