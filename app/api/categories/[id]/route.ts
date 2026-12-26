import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { deleteCategory, updateCategory } from '@/lib/data-store';
import { CategoryInputSchema, slugify } from '@/lib/validators';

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
    const parsed = CategoryInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updates = { ...parsed.data };
    if (updates.name && !updates.slug) {
      updates.slug = slugify(updates.name);
    }

    const category = await updateCategory(id, updates);
    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    revalidatePath('/', 'layout');
    revalidatePath('/shop');
    return NextResponse.json({ category });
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
  const deleted = await deleteCategory(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Category not found' }, { status: 404 });
  }
  revalidatePath('/', 'layout');
  revalidatePath('/shop');
  return NextResponse.json({ ok: true });
}
