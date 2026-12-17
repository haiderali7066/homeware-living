import { HomeClient } from '@/components/HomeClient';
import {
  getStoreSettings,
  listCategories,
  listProducts,
} from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [products, categories, settings] = await Promise.all([
    listProducts(),
    listCategories(),
    getStoreSettings(),
  ]);

  return (
    <HomeClient
      products={products}
      categories={categories}
      settings={settings}
    />
  );
}
