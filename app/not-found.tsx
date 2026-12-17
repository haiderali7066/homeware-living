import Link from 'next/link';
import { LuArrowLeft, LuSearch } from 'react-icons/lu';

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center gap-4 px-4 py-16 md:py-24 text-center">
      <span className="font-mono text-[13px] font-semibold uppercase tracking-wider text-primary">
        404 · Page Not Found
      </span>
      <h1 className="font-display text-[32px] md:text-[44px] leading-tight text-on-surface">
        We couldn&apos;t find that page
      </h1>
      <p className="font-body text-[14px] md:text-[16px] text-on-surface-variant max-w-md">
        The piece or page you&apos;re looking for may have moved or sold out.
        Browse our latest homeware arrivals instead.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface px-5 py-2.5 font-label text-[13px] font-semibold text-on-surface hover:border-primary transition-colors"
        >
          <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back Home</span>
        </Link>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-label text-[13px] font-semibold text-on-primary hover:bg-primary-container transition-colors"
        >
          <LuSearch className="h-4 w-4" aria-hidden="true" />
          <span>Browse Shop</span>
        </Link>
      </div>
    </section>
  );
}
