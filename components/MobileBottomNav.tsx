'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaWhatsapp } from 'react-icons/fa';
import {
  LuChevronRight,
  LuHouse,
  LuLayoutGrid,
  LuShoppingBag,
  LuX,
} from 'react-icons/lu';
import { CategoryIcon } from './CategoryIcon';
import { useStore } from './StoreProvider';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, isCartOpen, setCartOpen, categories, settings } =
    useStore();
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const cleanDigits = (settings.whatsappNumber || '923001234567').replace(
    /\D/g,
    ''
  );
  const message = encodeURIComponent(
    `Hello ${settings.storeName}! I'd like help with a product or order.`
  );

  const isHome = pathname === '/' && !categoriesOpen && !isCartOpen;

  return (
    <>
      {/* Slide-up Categories Sheet (Mobile Only) */}
      {categoriesOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end md:hidden">
          <button
            type="button"
            aria-label="Close categories menu"
            onClick={() => setCategoriesOpen(false)}
            className="fixed inset-0 bg-secondary/60 backdrop-blur-[1px]"
          />
          <section
            aria-label="Browse categories"
            className="relative z-10 flex max-h-[75vh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-outline-variant bg-surface text-on-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-outline-variant px-5 py-4">
              <div>
                <h2 className="font-headline text-[20px] leading-tight text-on-surface">
                  Categories
                </h2>
                <p className="font-body text-[12px] text-on-surface-variant">
                  Explore homeware by room &amp; style
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCategoriesOpen(false)}
                aria-label="Close categories sheet"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-outline-variant text-on-surface hover:bg-surface-container"
              >
                <LuX className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-outline-variant pb-4">
              <Link
                href="/shop"
                onClick={() => setCategoriesOpen(false)}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-container-low"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <LuLayoutGrid className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-title text-[15px] font-semibold text-on-surface">
                    Shop All Products
                  </span>
                </div>
                <LuChevronRight
                  className="h-4 w-4 text-on-surface-variant"
                  aria-hidden="true"
                />
              </Link>

              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  onClick={() => setCategoriesOpen(false)}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-surface-container-low"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-cream-surface text-on-surface">
                      <CategoryIcon name={cat.iconName} className="h-4 w-4" />
                    </span>
                    <span className="font-title text-[15px] font-semibold text-on-surface">
                      {cat.name}
                    </span>
                  </div>
                  <LuChevronRight
                    className="h-4 w-4 text-on-surface-variant"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar (Mobile Only) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant bg-surface/98 backdrop-blur-sm pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid h-14 grid-cols-4 divide-x divide-outline-variant/80">
          {/* Home */}
          <Link
            href="/"
            onClick={() => setCategoriesOpen(false)}
            aria-label="Home"
            aria-current={pathname === '/' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
              isHome
                ? 'text-primary'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            <LuHouse className="h-[21px] w-[21px]" aria-hidden="true" />
            <span className="font-label text-[10px] font-medium leading-none">
              Home
            </span>
          </Link>

          {/* Categories */}
          <button
            type="button"
            onClick={() => {
              setCartOpen(false);
              setCategoriesOpen((prev) => !prev);
            }}
            aria-label="Categories"
            aria-expanded={categoriesOpen}
            className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
              categoriesOpen || pathname.startsWith('/shop')
                ? 'text-primary'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            <LuLayoutGrid className="h-[21px] w-[21px]" aria-hidden="true" />
            <span className="font-label text-[10px] font-medium leading-none">
              Categories
            </span>
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={() => {
              setCategoriesOpen(false);
              setCartOpen(true);
            }}
            aria-label={`Cart (${cartCount} items)`}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-0.5 transition-colors ${
              isCartOpen || pathname.startsWith('/cart')
                ? 'text-primary'
                : 'text-on-surface hover:text-primary'
            }`}
          >
            <span className="relative inline-flex">
              <LuShoppingBag className="h-[21px] w-[21px]" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-label text-[10px] font-semibold leading-none text-on-primary tabular-nums">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="font-label text-[10px] font-medium leading-none">
              Cart
            </span>
          </button>

          {/* WhatsApp */}
          <a
            href={`https://wa.me/${cleanDigits}?text=${message}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="flex flex-col items-center justify-center gap-0.5 text-on-surface transition-colors hover:text-[#1EBE5D]"
          >
            <FaWhatsapp className="h-[21px] w-[21px]" aria-hidden="true" />
            <span className="font-label text-[10px] font-medium leading-none">
              WhatsApp
            </span>
          </a>
        </div>
      </nav>
    </>
  );
}
