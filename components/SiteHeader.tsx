'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LuChevronRight as ChevronRight,
  LuGift as Gift,
  LuMenu as Menu,
  LuSearch as Search,
  LuShoppingCart as ShoppingCart,
  LuTag as Tag,
  LuUser as User,
  LuX as X,
} from 'react-icons/lu';
import { BRAND_LOGO_DARK_PATH, BRAND_LOGO_PATH } from '@/lib/seed-data';
import { CategoryIcon } from './CategoryIcon';
import { useStore } from './StoreProvider';

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, setCartOpen, settings, categories } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const navLinkClass = (href: string) => {
    const active =
      href === '/' ? pathname === '/' : pathname.startsWith(href);
    return active
      ? 'font-label text-[12px] font-semibold tracking-[0.25px] text-on-inverse-surface underline decoration-primary decoration-2 underline-offset-8 whitespace-nowrap shrink-0'
      : 'font-label text-[12px] font-semibold tracking-[0.25px] text-outline hover:text-on-inverse-surface transition-colors whitespace-nowrap shrink-0';
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-primary text-on-primary px-4 md:px-6 py-2 text-center">
        <Link
          href="/shop?collection=sale"
          className="font-label text-[12px] font-semibold leading-[16px] tracking-[0.25px] hover:underline"
        >
          {settings.announcementText}
        </Link>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-inverse-surface text-on-inverse-surface border-b border-secondary-container">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2 md:flex md:flex-wrap md:items-center md:justify-between md:gap-4 md:px-6">
          <div className="contents md:flex md:items-center md:gap-4">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open category menu"
              className="justify-self-start md:justify-self-auto inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-on-inverse-surface hover:bg-secondary-container transition-colors"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              href="/"
              aria-label={settings.storeName}
              className="justify-self-center md:justify-self-auto inline-flex items-center justify-center px-1 py-0.5 shrink-0"
            >
              <Image
                src={BRAND_LOGO_DARK_PATH}
                alt={settings.storeName}
                width={140}
                height={93}
                priority
                className="h-14 md:h-11 w-auto object-contain mix-blend-screen"
              />
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-4 pl-2"
            >
              <Link href="/" className={navLinkClass('/')}>
                Home
              </Link>
              <Link href="/shop" className={navLinkClass('/shop')}>
                Shop
              </Link>
              <Link href="/about" className={navLinkClass('/about')}>
                About Us
              </Link>
              <Link href="/contact" className={navLinkClass('/contact')}>
                Contact Us
              </Link>
            </nav>
          </div>

          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-xl items-center rounded-[10px] bg-surface p-1 pl-3"
            role="search"
          >
            <Search
              className="h-4 w-4 text-on-surface-variant mr-2 shrink-0"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, brands and more..."
              aria-label="Search products"
              className="w-full border-0 bg-transparent p-0 font-body text-[14px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
            />
            <button
              type="submit"
              className="cursor-pointer rounded-sm bg-primary px-4 py-1.5 font-label text-[12px] font-semibold text-on-primary hover:bg-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-3 justify-self-end md:justify-self-auto md:gap-4 shrink-0">
            <Link
              href="/account"
              className="inline-flex h-9 w-9 md:h-auto md:w-auto flex-col items-center justify-center rounded-full md:rounded-none font-label text-[11px] font-semibold text-on-inverse-surface hover:bg-secondary-container md:hover:bg-transparent hover:text-outline transition-colors"
              aria-label="Account and Order Tracker"
            >
              <User className="h-5 w-5" aria-hidden="true" />
              <span className="hidden md:inline mt-0.5">Account</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative hidden md:flex cursor-pointer flex-col items-center font-label text-[11px] font-semibold text-on-inverse-surface hover:text-outline transition-colors"
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              <span className="hidden md:inline mt-0.5">Cart</span>
              <span className="absolute -top-1.5 -right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-label text-[11px] font-semibold text-on-primary tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Compact Mobile Search Row */}
        <div className="md:hidden px-4 pb-2">
          <form
            onSubmit={handleSearch}
            className="flex items-center rounded-full bg-surface p-0.5 pl-3"
            role="search"
          >
            <Search
              className="h-4 w-4 text-on-surface-variant mr-2 shrink-0"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mugs, cookware, decor..."
              aria-label="Search products"
              className="w-full border-0 bg-transparent py-1 font-body text-[13px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
            />
            <button
              type="submit"
              aria-label="Search"
              className="inline-flex h-7 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-on-primary"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </header>

      {/* Slide-over Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-secondary/60 backdrop-blur-[1px]"
          />
          <nav
            aria-label="Store navigation"
            className="relative z-10 flex h-full w-80 max-w-full flex-col bg-surface text-on-surface overflow-y-auto shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-outline-variant px-4 py-3">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center rounded-[6px] bg-[#FAF8F4] px-2 py-1 border border-outline-variant/50"
              >
                <Image
                  src={BRAND_LOGO_PATH}
                  alt={settings.storeName}
                  width={90}
                  height={56}
                  loading="lazy"
                  className="h-9 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-outline-variant text-on-surface hover:bg-surface-container"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col divide-y divide-outline-variant">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center justify-between px-4 py-3 ${
                  pathname === '/' ? 'bg-cream-surface text-primary' : 'text-on-surface'
                }`}
              >
                <span className="font-title text-[15px] font-semibold">Home</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/shop"
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center justify-between px-4 py-3 ${
                  pathname.startsWith('/shop')
                    ? 'bg-cream-surface text-primary'
                    : 'text-on-surface'
                }`}
              >
                <span className="font-title text-[15px] font-semibold">
                  Shop All Products
                </span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/about"
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center justify-between px-4 py-3 ${
                  pathname.startsWith('/about')
                    ? 'bg-cream-surface text-primary'
                    : 'text-on-surface'
                }`}
              >
                <span className="font-title text-[15px] font-semibold">
                  About Us
                </span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center justify-between px-4 py-3 ${
                  pathname.startsWith('/contact')
                    ? 'bg-cream-surface text-primary'
                    : 'text-on-surface'
                }`}
              >
                <span className="font-title text-[15px] font-semibold">
                  Contact Us
                </span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/shop?collection=exclusive"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between px-4 py-3 hover:bg-surface-container-low"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream-surface text-primary">
                    <Gift className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-title text-[15px] font-semibold text-on-surface">
                    Exclusive Products
                  </span>
                </div>
                <span className="font-label text-[11px] font-semibold text-primary">
                  Featured
                </span>
              </Link>

              <Link
                href="/shop?collection=clearance"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between px-4 py-3 hover:bg-surface-container-low"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream-surface text-primary">
                    <Tag className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-title text-[15px] font-semibold text-on-surface">
                    Stock Clearance
                  </span>
                </div>
                <span className="font-label text-[11px] font-semibold text-primary">
                  Sale
                </span>
              </Link>

              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-surface-container-low"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cream-surface text-on-surface">
                    <CategoryIcon name={cat.iconName} className="h-4 w-4" />
                  </span>
                  <span className="font-title text-[15px] font-semibold text-on-surface">
                    {cat.name}
                  </span>
                </Link>
              ))}

              <Link
                href="/account"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between px-4 py-3 text-on-surface hover:bg-surface-container-low"
              >
                <span className="font-title text-[14px] font-semibold">
                  Order Tracker &amp; Account
                </span>
                <ChevronRight className="h-4 w-4 text-on-surface-variant" />
              </Link>
              <Link
                href="/admin"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-between px-4 py-3 text-on-surface-variant hover:bg-surface-container-low"
              >
                <span className="font-title text-[14px] font-semibold">
                  Admin Portal
                </span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
