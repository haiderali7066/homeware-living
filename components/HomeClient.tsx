'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  LuArrowUpRight as ArrowUpRight,
  LuChevronLeft as ChevronLeft,
  LuChevronRight as ChevronRight,
  LuCreditCard as CreditCard,
  LuHeadphones as Headphones,
  LuPlus as Plus,
  LuStar as Star,
  LuTruck as Truck,
} from 'react-icons/lu';
import { BRANDS, PRODUCT_IMAGES } from '@/lib/seed-data';
import type { Category, Product, StoreSettings } from '@/lib/types';
import { NewsletterBand } from './NewsletterBand';
import { ProductCard } from './ProductCard';

export function HomeClient({
  products,
  categories,
  settings,
}: {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
}) {
  const [stripOffset, setStripOffset] = useState(0);
  const [paused, setPaused] = useState(false);

  const showcaseItems = useMemo(() => products.slice(0, 6), [products]);
  const exclusiveProducts = useMemo(
    () => products.filter((p) => p.isExclusive).slice(0, 4),
    [products]
  );
  const clearanceProducts = useMemo(
    () => products.filter((p) => p.isClearance).slice(0, 4),
    [products]
  );
  const newArrivalProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.isNewArrival)
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 8),
    [products]
  );

  useEffect(() => {
    if (paused || showcaseItems.length === 0) return;
    const timer = window.setInterval(() => {
      setStripOffset((prev) => (prev + 1) % showcaseItems.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, showcaseItems.length]);

  const orderedShowcase = useMemo(() => {
    if (showcaseItems.length === 0) return [];
    const rotated: Product[] = [];
    for (let i = 0; i < showcaseItems.length; i++) {
      rotated.push(showcaseItems[(i + stripOffset) % showcaseItems.length]);
    }
    return rotated;
  }, [showcaseItems, stripOffset]);

  const handlePrev = () => {
    if (showcaseItems.length === 0) return;
    setStripOffset(
      (prev) => (prev - 1 + showcaseItems.length) % showcaseItems.length
    );
  };

  const handleNext = () => {
    if (showcaseItems.length === 0) return;
    setStripOffset((prev) => (prev + 1) % showcaseItems.length);
  };

  return (
    <>
      {/* Hero Section (Warm Cream Surface) */}
      <section className="bg-cream-surface py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col items-center text-center gap-3">
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.6px] text-on-surface-variant">
            {settings.heroKicker}
          </span>
          <h1 className="font-display text-[30px] md:text-[44px] leading-[36px] md:leading-[50px] tracking-[-0.25px] md:tracking-[-0.5px] text-on-cream-surface text-balance">
            {settings.heroTitle}
          </h1>
          <p className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-cream-surface">
            <span>Up to </span>
            <span className="text-primary font-display text-[30px] md:text-[44px] tabular-nums">
              {settings.heroDiscountText}
            </span>
            <span> Off</span>
          </p>
          <p className="font-body text-[14px] leading-[21px] text-on-surface-variant max-w-xs md:max-w-prose text-pretty">
            {settings.heroSubtitle}
          </p>

          <Link
            href="/shop?collection=sale"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-on-primary font-label text-[14px] font-semibold transition-colors duration-150 hover:bg-primary-container"
          >
            <span>Shop Sale</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          {/* 6-Card Desktop / 3-Card Mobile Product Showcase Strip */}
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3 w-full pt-3">
            {orderedShowcase.map((item, idx) => {
              const tiltClass =
                idx % 2 === 0 ? 'md:-rotate-1' : 'md:rotate-1';
              const hiddenMobile = idx >= 3 ? 'hidden md:block' : '';
              return (
                <div
                  key={`${item.id}-${idx}`}
                  className={`${hiddenMobile} ${tiltClass} transition-transform duration-300 ease-out`}
                >
                  <Link
                    href={`/product/${item.slug}`}
                    className="block rounded-lg bg-surface p-2 border border-outline-variant shadow-sm hover:border-primary transition-colors"
                    aria-label={item.name}
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-[10px] bg-surface-container-low">
                      <Image
                        src={
                          item.images[0]?.url ||
                          PRODUCT_IMAGES.ceramicMug
                        }
                        alt={item.images[0]?.alt || item.name}
                        fill
                        sizes="(max-width: 768px) 33vw, 16vw"
                        className="object-cover"
                        priority={idx < 3}
                        loading={idx < 3 ? undefined : 'lazy'}
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Hero Strip Micro-Controls */}
          <div className="hidden md:flex w-full items-center justify-between pt-1">
            <span className="font-body text-[12px] text-on-surface-variant">
              Swipe or tap to explore
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous featured item"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface hover:border-primary"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="cursor-pointer rounded-full border border-outline-variant bg-surface px-3 py-1 font-label text-[11px] font-semibold text-on-surface hover:border-primary"
              >
                {paused ? 'Resume animation' : 'Pause animation'}
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next featured item"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-surface text-on-surface hover:border-primary"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Shop By Category */}
      <section
        id="categories"
        className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-4 md:gap-5 border-b border-outline-variant"
      >
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
              Find Your Everyday Favourites
            </p>
            <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
              Shop By Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="font-body text-[12px] text-on-surface-variant hover:text-primary"
          >
            Swipe to explore →
          </Link>
        </div>

        <div className="flex md:grid md:grid-cols-6 gap-3 overflow-x-auto pb-1">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${encodeURIComponent(cat.slug)}`}
              className="group flex w-32 shrink-0 md:w-auto flex-col items-center gap-2.5 rounded-md border border-outline-variant bg-surface p-2.5 md:p-3 text-center hover:border-primary transition-colors"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-sm bg-cream-surface">
                <Image
                  src={cat.imageUrl || PRODUCT_IMAGES.ceramicMug}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 128px, 16vw"
                  loading="lazy"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-label text-[12px] font-semibold leading-[16px] text-on-surface">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>

        <div className="hidden md:block h-0.5 w-full bg-outline-variant">
          <div className="h-0.5 w-1/3 bg-on-surface" />
        </div>
      </section>

      {/* Exclusive Products */}
      <section
        id="exclusive"
        className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-5 md:gap-6 border-b border-outline-variant"
      >
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
              Discover Our Exclusive Finds
            </p>
            <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
              Exclusive Products
            </h2>
          </div>
          <Link
            href="/shop?collection=exclusive"
            className="font-label text-[12px] font-semibold text-on-surface underline underline-offset-4 hover:text-primary whitespace-nowrap shrink-0"
          >
            View All ↗
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 items-stretch">
          {exclusiveProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Stock Clearance */}
      <section
        id="clearance"
        className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-5 md:gap-6 border-b border-outline-variant"
      >
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
              Explore The Clearance Collection
            </p>
            <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
              Stock Clearance
            </h2>
          </div>
          <Link
            href="/shop?collection=clearance"
            className="font-label text-[12px] font-semibold text-on-surface underline underline-offset-4 hover:text-primary whitespace-nowrap shrink-0"
          >
            View All ↗
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 items-stretch">
          {clearanceProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section
        id="new-arrivals"
        className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-5 md:gap-6 border-b border-outline-variant"
      >
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
              Fresh Studio Additions
            </p>
            <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop?collection=new"
            className="font-label text-[12px] font-semibold text-on-surface underline underline-offset-4 hover:text-primary whitespace-nowrap shrink-0"
          >
            View All ↗
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 items-stretch">
          {newArrivalProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Editorial Collections */}
      <section className="bg-cream-surface py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col gap-5 md:gap-6">
          <div>
            <p className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
              Make Room For Something Lovely
            </p>
            <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-cream-surface">
              Find Your Home’s Next Favourite
            </h2>
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-4 md:gap-6 overflow-x-auto pb-1 items-stretch">
            <article className="min-w-72 md:min-w-0 flex flex-col rounded-lg border border-outline-variant bg-surface overflow-hidden">
              <div className="relative h-44 md:h-56 w-full bg-surface-container-low">
                <Image
                  src={PRODUCT_IMAGES.ceramicMug}
                  alt="Stoneware dinnerware collection"
                  fill
                  sizes="(max-width: 768px) 80vw, 33vw"
                  loading="lazy"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4 md:p-6 flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
                  Dinnerware &amp; Serveware
                </span>
                <h3 className="font-title text-[18px] font-semibold text-on-surface">
                  Set a Beautiful Table
                </h3>
                <Link
                  href="/shop?category=dinnerware-serveware"
                  className="font-label text-[12px] font-semibold text-primary pt-1 hover:underline"
                >
                  Explore collection ↗
                </Link>
              </div>
            </article>

            <article className="min-w-72 md:min-w-0 flex flex-col rounded-lg border border-outline-variant bg-surface overflow-hidden">
              <div className="relative h-44 md:h-56 w-full bg-surface-container-low">
                <Image
                  src={PRODUCT_IMAGES.glassPitcher}
                  alt="Drinkware and coffee ritual collection"
                  fill
                  sizes="(max-width: 768px) 80vw, 33vw"
                  loading="lazy"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4 md:p-6 flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
                  Drinkware &amp; Tea Coffee
                </span>
                <h3 className="font-title text-[18px] font-semibold text-on-surface">
                  Make Time for a Sip
                </h3>
                <Link
                  href="/shop?category=drinkware-tea"
                  className="font-label text-[12px] font-semibold text-primary pt-1 hover:underline"
                >
                  Explore collection ↗
                </Link>
              </div>
            </article>

            <article className="min-w-72 md:min-w-0 flex flex-col rounded-lg border border-outline-variant bg-surface overflow-hidden">
              <div className="relative h-44 md:h-56 w-full bg-surface-container-low">
                <Image
                  src={PRODUCT_IMAGES.tableLamp}
                  alt="Curated living accents collection"
                  fill
                  sizes="(max-width: 768px) 80vw, 33vw"
                  loading="lazy"
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="p-4 md:p-6 flex flex-col gap-1">
                <span className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
                  Home Décor
                </span>
                <h3 className="font-title text-[18px] font-semibold text-on-surface">
                  Details That Feel Like Home
                </h3>
                <Link
                  href="/about"
                  className="font-label text-[12px] font-semibold text-primary pt-1 hover:underline"
                >
                  Our Craft Story ↗
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Shop By Brand (6-Column Desktop Grid) */}
      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-4 md:gap-5 border-b border-outline-variant">
        <div>
          <p className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
            Your Favourite Names, All In One Place
          </p>
          <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
            Shop By Brand
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {BRANDS.map((brand) => (
            <Link
              key={brand}
              href={`/shop?brand=${encodeURIComponent(brand)}`}
              className="rounded-sm border border-outline-variant bg-surface px-3 py-3 text-center font-label text-[12px] font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors"
            >
              {brand}
            </Link>
          ))}
        </div>
      </section>

      {/* From Our Customers */}
      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 flex flex-col items-center text-center gap-3">
        <p className="font-body text-[12px] text-on-surface-variant">
          Real reviews from our shopping community
        </p>
        <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
          From Our Customers
        </h2>
        <div className="flex flex-col items-center gap-1 pt-1">
          <h3 className="font-title text-[18px] font-semibold text-on-surface">
            Our customers love us
          </h3>
          <p className="font-label text-[12px] font-semibold text-on-surface-variant tabular-nums">
            4.9 star · Based on 184 verified reviews
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full pt-2 text-left">
          <article className="rounded-lg border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-title text-[15px] font-semibold text-on-surface">
                Ayesha K.
              </span>
              <div className="flex items-center text-warning" aria-label="5 stars">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-warning text-warning"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
              The stoneware mugs and brass tissue box arrived double-boxed in
              three days. Glaze finish feels genuinely heirloom quality.
            </p>
          </article>

          <article className="rounded-lg border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-title text-[15px] font-semibold text-on-surface">
                Aliyan M.
              </span>
              <div className="flex items-center text-warning" aria-label="5 stars">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-warning text-warning"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
              Used the sage Dutch oven all week—even heat distribution and zero
              sticking. Packaging kept everything spotless.
            </p>
          </article>

          <article className="rounded-lg border border-outline-variant bg-surface-container-low p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-title text-[15px] font-semibold text-on-surface">
                Zoya R.
              </span>
              <div className="flex items-center text-warning" aria-label="5 stars">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-warning text-warning"
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant">
              Love the pleated linen lamp! Warm light in the evening and super
              responsive WhatsApp team when I asked about bulb size.
            </p>
          </article>
        </div>
      </section>

      {/* Dark Trust / Value Prop Band */}
      <section className="bg-inverse-surface text-on-inverse-surface py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex md:flex-col items-start gap-3 md:gap-2 border-b md:border-b-0 md:border-r border-secondary-container pb-4 md:pb-0 md:pr-6">
            <Truck
              className="h-6 w-6 text-primary-container md:hidden shrink-0"
              aria-hidden="true"
            />
            <span className="hidden md:inline font-mono text-[12px] text-outline tabular-nums">
              01
            </span>
            <div>
              <h3 className="font-title text-[15px] md:text-[18px] font-semibold text-on-inverse-surface">
                Delivered across the country
              </h3>
              <p className="font-body text-[12px] md:text-[14px] text-outline mt-1">
                Expected within 3–5 business days with double-wall breakage
                protection.
              </p>
            </div>
          </div>

          <div className="flex md:flex-col items-start gap-3 md:gap-2 border-b md:border-b-0 md:border-r border-secondary-container pb-4 md:pb-0 md:pr-6">
            <CreditCard
              className="h-6 w-6 text-primary-container md:hidden shrink-0"
              aria-hidden="true"
            />
            <span className="hidden md:inline font-mono text-[12px] text-outline tabular-nums">
              02
            </span>
            <div>
              <h3 className="font-title text-[15px] md:text-[18px] font-semibold text-on-inverse-surface">
                Pay your way
              </h3>
              <p className="font-body text-[12px] md:text-[14px] text-outline mt-1">
                Cash on Delivery and SafePay card checkout available on all
                eligible orders.
              </p>
            </div>
          </div>

          <div className="flex md:flex-col items-start gap-3 md:gap-2">
            <Headphones
              className="h-6 w-6 text-primary-container md:hidden shrink-0"
              aria-hidden="true"
            />
            <span className="hidden md:inline font-mono text-[12px] text-outline tabular-nums">
              03
            </span>
            <div>
              <h3 className="font-title text-[15px] md:text-[18px] font-semibold text-on-inverse-surface">
                Support when you need it
              </h3>
              <p className="font-body text-[12px] md:text-[14px] text-outline mt-1">
                Direct WhatsApp and email care for order tracking, exchanges,
                and guidance.
              </p>
              <Link
                href="/contact"
                className="inline-block pt-2 font-label text-[12px] font-semibold text-on-inverse-surface underline underline-offset-4 hover:text-primary-container"
              >
                Contact Support ↗
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-5 md:gap-6">
        <div>
          <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
            Frequently Asked Questions
          </h2>
          <p className="font-body text-[13px] md:text-[14px] text-on-surface-variant">
            Find quick answers to common questions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5">
            <div className="relative h-44 md:h-72 w-full overflow-hidden rounded-lg border border-outline-variant">
              <Image
                src={PRODUCT_IMAGES.tableLamp}
                alt="Curated Homeware and Living accents"
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                loading="lazy"
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col gap-2.5">
            <details
              name="home-faq"
              className="group rounded-[10px] border border-outline-variant bg-surface"
              open
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-title text-[15px] font-semibold text-on-surface">
                <span>Do you offer Cash on Delivery?</span>
                <Plus
                  className="h-4 w-4 text-on-surface-variant transition-transform duration-150 group-open:rotate-45 shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <div className="border-t border-outline-variant px-4 py-3">
                <p className="font-body text-[14px] text-on-surface-variant">
                  Yes, Cash on Delivery and SafePay online checkout are
                  available on all eligible orders nationwide.
                </p>
              </div>
            </details>

            <details
              name="home-faq"
              className="group rounded-[10px] border border-outline-variant bg-surface"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-title text-[15px] font-semibold text-on-surface">
                <span>How long does delivery take?</span>
                <Plus
                  className="h-4 w-4 text-on-surface-variant transition-transform duration-150 group-open:rotate-45 shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <div className="border-t border-outline-variant px-4 py-3">
                <p className="font-body text-[14px] text-on-surface-variant">
                  Orders dispatch within 24 hours and arrive within 3 to 5
                  business days.
                </p>
              </div>
            </details>

            <details
              name="home-faq"
              className="group rounded-[10px] border border-outline-variant bg-surface"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-title text-[15px] font-semibold text-on-surface">
                <span>What if I receive a damaged item?</span>
                <Plus
                  className="h-4 w-4 text-on-surface-variant transition-transform duration-150 group-open:rotate-45 shrink-0"
                  aria-hidden="true"
                />
              </summary>
              <div className="border-t border-outline-variant px-4 py-3">
                <p className="font-body text-[14px] text-on-surface-variant">
                  Share a photo via our Contact page or WhatsApp within 48 hours
                  for a free replacement.
                </p>
              </div>
            </details>
          </div>
        </div>
      </section>

      <NewsletterBand />
    </>
  );
}
