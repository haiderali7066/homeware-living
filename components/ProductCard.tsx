'use client';

import Image from 'next/image';
import Link from 'next/link';
import { LuShoppingBag as ShoppingBag } from 'react-icons/lu';
import { formatRs, getDiscountPercent } from '@/lib/seed-data';
import type { Product } from '@/lib/types';
import { useStore } from './StoreProvider';

export function ProductCard({
  product,
  compactFooter = false,
}: {
  product: Product;
  compactFooter?: boolean;
}) {
  const { addToCart } = useStore();
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const savings = Math.max(0, product.originalPrice - product.price);
  const primaryImage =
    product.images[0]?.url || '/images/products/prod_ceramic_mug.jpg';
  const primaryAlt = product.images[0]?.alt || product.name;

  return (
    <article className="group flex flex-col justify-between gap-2.5 rounded-md bg-surface transition-transform duration-150 hover:-translate-y-0.5">
      <div className="flex flex-col gap-2.5">
        <div className="relative aspect-square w-full overflow-hidden rounded-md border border-outline-variant bg-surface-container-low">
          {discount > 0 && (
            <span className="absolute top-2 left-2 z-10 rounded-full bg-primary px-2 py-0.5 font-label text-[11px] font-semibold leading-[14px] tracking-[0.4px] text-on-primary tabular-nums">
              -{discount}%
            </span>
          )}
          {!product.inStock && (
            <span className="absolute top-2 right-2 z-10 rounded-sm bg-inverse-surface/85 px-2 py-0.5 font-label text-[11px] font-semibold text-on-inverse-surface">
              Sold Out
            </span>
          )}

          <Link
            href={`/product/${product.slug}`}
            className="block h-full w-full"
            aria-label={`View ${product.name}`}
          >
            <Image
              src={primaryImage}
              alt={primaryAlt}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              loading="lazy"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              referrerPolicy="no-referrer"
            />
          </Link>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => addToCart(product, 1)}
            aria-label={`Add ${product.name} to bag`}
            className="absolute right-2 bottom-2 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface shadow-sm transition-colors duration-150 hover:bg-primary hover:text-on-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <header className="flex flex-col gap-1">
          <Link
            href={`/product/${product.slug}`}
            className="font-body text-[14px] leading-[21px] text-on-surface transition-colors hover:text-primary line-clamp-2"
          >
            {product.name}
          </Link>
          <div className="flex items-baseline gap-2">
            <span className="font-title text-[15px] font-semibold leading-[20px] text-primary tabular-nums">
              {formatRs(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="font-body text-[12px] leading-[18px] text-on-surface-variant line-through tabular-nums">
                {formatRs(product.originalPrice)}
              </span>
            )}
          </div>
        </header>
      </div>

      {savings > 0 && (
        <footer className="flex flex-col gap-0.5 rounded-sm bg-sale-tint px-2 py-2 text-center">
          {!compactFooter && (
            <span className="hidden md:block font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-sale-tint">
              Sale Price
            </span>
          )}
          <p className="font-label text-[12px] font-semibold leading-[16px] tracking-[0.25px] text-on-sale-tint tabular-nums">
            You save {formatRs(savings)}
          </p>
          {!compactFooter && (
            <span className="hidden md:block font-body text-[12px] leading-[16px] text-on-surface-variant">
              Discount already included in the displayed price
            </span>
          )}
        </footer>
      )}
    </article>
  );
}
