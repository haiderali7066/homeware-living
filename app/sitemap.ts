import type { MetadataRoute } from 'next';
import { listProducts } from '@/lib/data-store';
import { getSiteUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const products = await listProducts();

  const staticRoutes = [
    '',
    '/shop',
    '/about',
    '/contact',
    '/cart',
    '/account',
    '/policies/privacy',
    '/policies/terms',
    '/policies/shipping',
    '/policies/returns',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/product/${product.slug}`,
    lastModified: new Date(product.createdAt),
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...productRoutes];
}
