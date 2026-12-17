import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  LuBadgeCheck as BadgeCheck,
  LuPackage as Package,
  LuTrees as Trees,
} from 'react-icons/lu';
import { NewsletterBand } from '@/components/NewsletterBand';
import { PRODUCT_IMAGES } from '@/lib/seed-data';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn how Homeware & Living partners with small-batch ceramic kilns, glassmakers, and cast-iron foundries to craft everyday pieces built to last.',
};

export default function AboutPage() {
  return (
    <>
      {/* About Hero Split */}
      <section className="bg-cream-surface py-8 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-6 flex flex-col gap-3">
            <span className="font-label text-[12px] font-semibold uppercase tracking-wider text-primary">
              Our Story &amp; Craft
            </span>
            <h1 className="font-display text-[30px] md:text-[44px] leading-[36px] md:leading-[50px] tracking-[-0.25px] md:tracking-[-0.5px] text-on-cream-surface text-balance">
              Style your home your way, built to last
            </h1>
            <p className="font-body text-[14px] md:text-[16px] leading-[21px] md:leading-[24px] text-on-surface-variant max-w-prose text-pretty">
              Homeware &amp; Living started with a simple belief: everyday
              pieces—the mug you reach for at dawn, the Dutch oven on Sunday,
              the lamp beside your bed—should bring quiet joy without inflated
              luxury markups.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
              <Link
                href="/shop"
                className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-6 py-3 text-on-primary font-label text-[14px] font-semibold hover:bg-primary-container transition-colors"
              >
                Browse Our Collection
              </Link>
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface px-6 py-3 text-on-surface font-label text-[14px] font-semibold hover:bg-surface-container transition-colors"
              >
                Talk to Our Team
              </Link>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-outline-variant bg-surface">
              <Image
                src={PRODUCT_IMAGES.cookwarePot}
                alt="Handcrafted stoneware bowls and enameled cookware in our studio"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship & Metrics */}
      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-center border-b border-outline-variant">
        <div className="md:col-span-7 flex flex-col gap-3">
          <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
            Crafted for real kitchens and living rooms
          </h2>
          <p className="font-body text-[14px] md:text-[16px] leading-[21px] md:leading-[24px] text-on-surface-variant max-w-prose text-pretty">
            We partner directly with small-batch ceramic kilns, borosilicate
            glassmakers, and cast-iron foundries. By working directly with
            makers, we test every glaze, lid seal, and handle weight ourselves
            before it reaches your doorstep.
          </p>
        </div>
        <div className="md:col-span-5 grid grid-cols-2 gap-3">
          <div className="rounded-md border border-outline-variant bg-surface-container-low p-4 md:p-6 flex flex-col gap-1">
            <span className="font-display text-[24px] md:text-[32px] text-primary tabular-nums">
              18,400+
            </span>
            <span className="font-body text-[12px] md:text-[14px] text-on-surface-variant">
              Homes styled nationwide
            </span>
          </div>
          <div className="rounded-md border border-outline-variant bg-surface-container-low p-4 md:p-6 flex flex-col gap-1">
            <span className="font-display text-[24px] md:text-[32px] text-primary tabular-nums">
              100%
            </span>
            <span className="font-body text-[12px] md:text-[14px] text-on-surface-variant">
              Lead-free, food-safe glazes
            </span>
          </div>
        </div>
      </section>

      {/* Quality & Material Sourcing */}
      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-6">
        <div>
          <span className="font-label text-[11px] font-semibold uppercase tracking-[0.4px] text-on-surface-variant">
            Quality &amp; Sourcing
          </span>
          <h2 className="font-headline text-[24px] md:text-[32px] leading-[30px] md:leading-[38px] text-on-surface">
            What goes into every piece
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 items-stretch">
          <article className="flex flex-row md:flex-col items-start gap-3 md:gap-4 rounded-md border border-outline-variant bg-surface p-4 md:p-6">
            <span className="inline-flex h-10 w-10 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-full bg-cream-surface text-primary">
              <BadgeCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-title text-[15px] md:text-[18px] font-semibold text-on-surface">
                High-fired stoneware &amp; borosilicate
              </h3>
              <p className="font-body text-[13px] md:text-[14px] text-on-surface-variant text-pretty">
                Dishwasher-safe, thermal-shock resistant materials chosen to
                survive busy family kitchens.
              </p>
            </div>
          </article>

          <article className="flex flex-row md:flex-col items-start gap-3 md:gap-4 rounded-md border border-outline-variant bg-surface p-4 md:p-6">
            <span className="inline-flex h-10 w-10 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-full bg-cream-surface text-primary">
              <Trees className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-title text-[15px] md:text-[18px] font-semibold text-on-surface">
                Responsibly harvested bamboo &amp; linen
              </h3>
              <p className="font-body text-[13px] md:text-[14px] text-on-surface-variant text-pretty">
                Natural textures that age gracefully across your pantry, dining
                table, and bedside.
              </p>
            </div>
          </article>

          <article className="flex flex-row md:flex-col items-start gap-3 md:gap-4 rounded-md border border-outline-variant bg-surface p-4 md:p-6">
            <span className="inline-flex h-10 w-10 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-full bg-cream-surface text-primary">
              <Package className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="font-title text-[15px] md:text-[18px] font-semibold text-on-surface">
                Drop-tested protective packaging
              </h3>
              <p className="font-body text-[13px] md:text-[14px] text-on-surface-variant text-pretty">
                Double-walled recyclable inserts keep fragile glass and ceramics
                intact in transit.
              </p>
            </div>
          </article>
        </div>
      </section>

      <NewsletterBand />
    </>
  );
}
