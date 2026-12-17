'use client';

import React, { useMemo, useState } from 'react';
import {
  LuSearch as Search,
  LuSlidersHorizontal as SlidersHorizontal,
  LuX as X,
} from 'react-icons/lu';
import { BRANDS, getDiscountPercent } from '@/lib/seed-data';
import type { Category, Product } from '@/lib/types';
import { ProductCard } from './ProductCard';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount';

export function ShopClient({
  initialProducts,
  categories,
  initialQuery = '',
  initialCategory = 'all',
  initialBrand = 'all',
  initialCollection = 'all',
}: {
  initialProducts: Product[];
  categories: Category[];
  initialQuery?: string;
  initialCategory?: string;
  initialBrand?: string;
  initialCollection?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [collection, setCollection] = useState(initialCollection);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    let list = [...initialProducts];

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (category !== 'all') {
      const cat = category.toLowerCase();
      list = list.filter(
        (p) =>
          p.categorySlug.toLowerCase() === cat ||
          p.category.toLowerCase() === cat
      );
    }

    if (brand !== 'all') {
      list = list.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
    }

    if (collection === 'exclusive') {
      list = list.filter((p) => p.isExclusive);
    } else if (collection === 'clearance') {
      list = list.filter((p) => p.isClearance);
    } else if (collection === 'new') {
      list = list.filter((p) => p.isNewArrival);
    } else if (collection === 'sale') {
      list = list.filter((p) => p.originalPrice > p.price);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount') {
      list.sort(
        (a, b) =>
          getDiscountPercent(b.price, b.originalPrice) -
          getDiscountPercent(a.price, a.originalPrice)
      );
    }

    return list;
  }, [
    initialProducts,
    query,
    category,
    brand,
    collection,
    inStockOnly,
    sortBy,
  ]);

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
    setBrand('all');
    setCollection('all');
    setInStockOnly(false);
    setSortBy('featured');
  };

  const hasActiveFilter =
    query.trim() !== '' ||
    category !== 'all' ||
    brand !== 'all' ||
    collection !== 'all' ||
    inStockOnly;

  return (
    <>
      <section className="bg-cream-surface py-8 md:py-10 border-b border-outline-variant">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col gap-2">
          <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-primary">
            Complete Store Catalogue
          </span>
          <h1 className="font-display text-[30px] md:text-[40px] leading-[36px] md:leading-[46px] text-on-cream-surface">
            Shop Homeware &amp; Living
          </h1>
          <p className="font-body text-[14px] text-on-surface-variant max-w-prose">
            Browse everyday stoneware, borosilicate drinkware, enameled
            cookware, pantry organizers, and warm lighting.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-6 md:py-8 flex flex-col gap-6">
        {/* Filter Bar */}
        <div className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-container-low p-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search
                className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by product, brand, or material..."
                aria-label="Filter catalogue"
                className="w-full rounded-[10px] border border-outline-variant bg-surface pl-9 pr-4 py-2 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal
                  className="h-4 w-4 text-on-surface-variant"
                  aria-hidden="true"
                />
                <select
                  aria-label="Filter by brand"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="rounded-[10px] border border-outline-variant bg-surface px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="all">All Brands</option>
                  {BRANDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-[10px] border border-outline-variant bg-surface px-3 py-2 font-body text-[13px] text-on-surface focus:border-primary focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount">Biggest Savings</option>
              </select>

              <label className="inline-flex items-center gap-2 cursor-pointer font-body text-[13px] text-on-surface">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-outline-variant text-primary focus:ring-primary"
                />
                <span>In stock only</span>
              </label>
            </div>
          </div>

          {/* Collection & Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-t border-outline-variant pt-3">
            {[
              { key: 'all', label: 'All Collections' },
              { key: 'exclusive', label: 'Exclusive' },
              { key: 'clearance', label: 'Clearance' },
              { key: 'new', label: 'New Arrivals' },
              { key: 'sale', label: 'On Sale' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCollection(tab.key)}
                className={`cursor-pointer rounded-md px-3 py-1.5 font-label text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  collection === tab.key
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface border border-outline-variant text-on-surface hover:border-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <span className="h-4 w-px bg-outline-variant mx-1 hidden sm:inline-block" />

            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`cursor-pointer rounded-md px-3 py-1.5 font-label text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === 'all'
                  ? 'bg-inverse-surface text-on-inverse-surface'
                  : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={`cursor-pointer rounded-md px-3 py-1.5 font-label text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  category.toLowerCase() === cat.slug.toLowerCase()
                    ? 'bg-inverse-surface text-on-inverse-surface'
                    : 'bg-surface border border-outline-variant text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Results Meta */}
        <div className="flex items-center justify-between gap-2">
          <p className="font-body text-[13px] text-on-surface-variant tabular-nums">
            Showing {filteredProducts.length} of {initialProducts.length} items
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex cursor-pointer items-center gap-1 font-label text-[12px] font-semibold text-primary hover:underline"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-lg border border-outline-variant bg-surface-container-low p-10 text-center flex flex-col items-center gap-3">
            <p className="font-title text-[18px] font-semibold text-on-surface">
              No matching products found
            </p>
            <p className="font-body text-[14px] text-on-surface-variant">
              Try adjusting your search keyword or clearing active filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="cursor-pointer rounded-full bg-primary px-6 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 items-stretch">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
