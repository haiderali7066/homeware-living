import type { Metadata } from 'next';
import { ShopClient } from '@/components/ShopClient';
import { listCategories, listProducts } from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Shop All Homeware',
  description:
    'Filter and shop handcrafted stoneware mugs, borosilicate glassware, enameled cast-iron Dutch ovens, bamboo pantry jars, and linen lamps.',
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    brand?: string;
    collection?: string;
  }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    listProducts(),
    listCategories(),
  ]);

  const filterKey = `${params.q || ''}|${params.category || 'all'}|${params.brand || 'all'}|${params.collection || 'all'}`;

  return (
    <ShopClient
      key={filterKey}
      initialProducts={products}
      categories={categories}
      initialQuery={params.q || ''}
      initialCategory={params.category || 'all'}
      initialBrand={params.brand || 'all'}
      initialCollection={params.collection || 'all'}
    />
  );
}
