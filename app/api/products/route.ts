import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { createProduct, listProducts } from '@/lib/data-store';
import { ProductInputSchema, slugify } from '@/lib/validators';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const products = await listProducts({
    q: searchParams.get('q') ?? undefined,
    category: searchParams.get('category') ?? undefined,
    brand: searchParams.get('brand') ?? undefined,
    collection: searchParams.get('collection') ?? undefined,
  });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const auth = requireStaff(req, ['admin', 'manager']);
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const parsed = ProductInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = data.slug || slugify(data.name);
    const id = `prod-${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
    const slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;

    const product = await createProduct({
      id,
      name: data.name,
      slug,
      sku: data.sku,
      category: data.category,
      categorySlug: data.categorySlug || slugify(data.category),
      brand: data.brand,
      price: data.price,
      originalPrice: Math.max(data.originalPrice, data.price),
      description: data.description,
      dimensions: data.dimensions,
      material: data.material,
      careInstructions: data.careInstructions,
      images: data.images,
      inStock: data.inStock,
      stockCount: data.stockCount,
      isExclusive: data.isExclusive,
      isClearance: data.isClearance,
      isNewArrival: data.isNewArrival,
      rating: 4.9,
      reviewCount: 1,
      createdAt: new Date().toISOString(),
    });

    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
