'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LuCheck as Check,
  LuMinus as Minus,
  LuPlus as Plus,
  LuShieldCheck as ShieldCheck,
  LuShoppingBag as ShoppingBag,
  LuStar as Star,
  LuTruck as Truck,
} from 'react-icons/lu';
import { formatRs, getDiscountPercent } from '@/lib/seed-data';
import type { Product } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { useStore } from './StoreProvider';

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const router = useRouter();
  const { addToCart, settings } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const savings = Math.max(0, product.originalPrice - product.price);
  const activeImage =
    product.images[selectedIdx]?.url ||
    product.images[0]?.url ||
    '/images/products/prod_ceramic_mug.jpg';

  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push('/checkout');
  };

  return (
    <>
      <div className="bg-surface-container-low border-b border-outline-variant">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto max-w-7xl px-4 md:px-6 py-3 flex items-center gap-2 font-body text-[12px] text-on-surface-variant"
        >
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/shop?category=${encodeURIComponent(product.categorySlug)}`}
            className="hover:text-primary"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-on-surface truncate">{product.name}</span>
        </nav>
      </div>

      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sticky Gallery Left */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 flex flex-col gap-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-outline-variant bg-surface-container-low">
            {discount > 0 && (
              <span className="absolute top-3 left-3 z-10 rounded-full bg-primary px-3 py-1 font-label text-[12px] font-semibold text-on-primary tabular-nums">
                -{discount}% OFF
              </span>
            )}
            <Image
              src={activeImage}
              alt={product.images[selectedIdx]?.alt || product.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
              referrerPolicy="no-referrer"
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img.url}-${i}`}
                  type="button"
                  onClick={() => setSelectedIdx(i)}
                  className={`relative aspect-square overflow-hidden rounded-md border bg-surface-container-low cursor-pointer ${
                    selectedIdx === i
                      ? 'border-primary ring-1 ring-primary'
                      : 'border-outline-variant'
                  }`}
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes="120px"
                    loading="lazy"
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module Right */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 font-label text-[12px] font-semibold uppercase tracking-wider text-on-surface-variant">
              {product.brand && (
                <>
                  <span>{product.brand}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>

            <h1 className="font-display text-[28px] md:text-[36px] leading-[34px] md:leading-[42px] text-on-surface text-balance">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 pt-1">
              <div className="flex items-center text-warning" aria-label={`${product.rating} stars`}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-warning text-warning"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="font-body text-[13px] text-on-surface-variant tabular-nums">
                {product.rating.toFixed(1)} · {product.reviewCount} verified reviews
              </span>
            </div>
          </div>

          {/* Pricing Block */}
          <div className="rounded-lg border border-outline-variant bg-cream-surface p-4 flex flex-col gap-2">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-[28px] text-primary tabular-nums">
                {formatRs(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="font-body text-[16px] text-on-surface-variant line-through tabular-nums">
                  {formatRs(product.originalPrice)}
                </span>
              )}
            </div>
            {savings > 0 && (
              <div className="inline-flex items-center gap-2 rounded-sm bg-sale-tint px-3 py-1.5 w-fit">
                <span className="font-label text-[12px] font-semibold text-on-sale-tint tabular-nums">
                  You save {formatRs(savings)} · Discount already applied
                </span>
              </div>
            )}
            <p className="font-body text-[12px] text-on-surface-variant pt-1">
              {product.inStock ? (
                <span className="inline-flex items-center gap-1.5 text-success font-semibold">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  In stock ({product.stockCount} available) · Ships in 24 hours
                </span>
              ) : (
                <span className="text-error font-semibold">
                  Currently out of stock
                </span>
              )}
            </p>
          </div>

          <p className="font-body text-[15px] leading-[23px] text-on-surface-variant text-pretty">
            {product.description}
          </p>

          {/* Quantity & Buy Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <div className="inline-flex items-center justify-between rounded-full border border-outline-variant bg-surface px-2 py-1.5">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="min-w-10 text-center font-mono text-[14px] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-on-surface hover:bg-surface-container"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => addToCart(product, quantity)}
              className="flex-1 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-label text-[14px] font-semibold text-on-primary hover:bg-primary-container transition-colors disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>Add to Bag</span>
            </button>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleBuyNow}
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-on-surface bg-inverse-surface px-6 py-3 font-label text-[14px] font-semibold text-on-inverse-surface hover:bg-secondary-container transition-colors disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>

          {/* Product Details & Specifications */}
          <div className="divide-y divide-outline-variant border-y border-outline-variant mt-2">
            {product.dimensions && (
              <div className="py-3 flex flex-col gap-0.5">
                <span className="font-label text-[12px] font-semibold text-on-surface">
                  Dimensions &amp; Capacity
                </span>
                <span className="font-body text-[14px] text-on-surface-variant">
                  {product.dimensions}
                </span>
              </div>
            )}
            {product.material && (
              <div className="py-3 flex flex-col gap-0.5">
                <span className="font-label text-[12px] font-semibold text-on-surface">
                  Materials
                </span>
                <span className="font-body text-[14px] text-on-surface-variant">
                  {product.material}
                </span>
              </div>
            )}
            {product.careInstructions && (
              <div className="py-3 flex flex-col gap-0.5">
                <span className="font-label text-[12px] font-semibold text-on-surface">
                  Care Instructions
                </span>
                <span className="font-body text-[14px] text-on-surface-variant">
                  {product.careInstructions}
                </span>
              </div>
            )}
          </div>

          {/* Trust Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-start gap-3 rounded-md border border-outline-variant bg-surface-container-low p-3.5">
              <Truck className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
              <div>
                <p className="font-label text-[12px] font-semibold text-on-surface">
                  3–5 Day Delivery
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  Free shipping on orders over{' '}
                  {formatRs(settings.freeDeliveryThreshold)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-md border border-outline-variant bg-surface-container-low p-3.5">
              <ShieldCheck
                className="h-5 w-5 text-primary shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-label text-[12px] font-semibold text-on-surface">
                  Breakage Protection
                </p>
                <p className="font-body text-[12px] text-on-surface-variant">
                  48-hour photo replacement guarantee on transit damage
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 border-t border-outline-variant flex flex-col gap-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
                Pair With Your Space
              </p>
              <h2 className="font-headline text-[24px] md:text-[28px] text-on-surface">
                You May Also Like
              </h2>
            </div>
            <Link
              href="/shop"
              className="font-label text-[12px] font-semibold text-on-surface underline underline-offset-4 hover:text-primary"
            >
              Shop All ↗
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 items-stretch">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
