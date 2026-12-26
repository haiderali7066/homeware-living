'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  LuArrowUp as ArrowUp,
  LuCamera as Camera,
  LuChevronDown as ChevronDown,
  LuMail as Mail,
} from 'react-icons/lu';
import { FaWhatsapp as MessageCircle } from 'react-icons/fa';
import { BRAND_LOGO_DARK_PATH } from '@/lib/seed-data';
import { useStore } from './StoreProvider';

export function SiteFooter() {
  const { settings } = useStore();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-inverse-surface text-on-inverse-surface py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col gap-6">
        {/* Desktop 3-Column Footer */}
        <div className="hidden md:grid grid-cols-3 gap-6 border-b border-secondary-container pb-8">
          <div className="flex flex-col gap-2">
            <h3 className="font-title text-[15px] font-semibold text-on-inverse-surface">
              Our Policies
            </h3>
            <ul className="flex flex-col gap-1.5 font-body text-[12px] text-outline">
              <li>
                <Link
                  href="/policies/returns"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  Returns &amp; Breakage Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/shipping"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/privacy"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/policies/terms"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="font-title text-[15px] font-semibold text-on-inverse-surface">
              Customer Care
            </h3>
            <ul className="flex flex-col gap-1.5 font-body text-[12px] text-outline">
              <li>
                <Link
                  href="/"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  Shop All
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-on-inverse-surface transition-colors"
                >
                  Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="font-title text-[15px] font-semibold text-on-inverse-surface">
              Get in Touch
            </h3>
            <p className="font-body text-[12px] text-outline">
              Questions on an order or product care? Our team is here daily from
              10 AM – 8 PM.
            </p>
            <p className="font-mono text-[12px] text-on-inverse-surface break-all">
              {settings.supportEmail}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Link
                href="/shop"
                aria-label="Gallery"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface text-on-surface hover:bg-primary hover:text-on-primary transition-colors"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface text-on-surface hover:bg-primary hover:text-on-primary transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={`mailto:${settings.supportEmail}`}
                aria-label="Email"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface text-on-surface hover:bg-primary hover:text-on-primary transition-colors"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Mobile Accordion Footer */}
        <div className="flex md:hidden flex-col divide-y divide-secondary-container">
          <details className="group py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between font-title text-[15px] font-semibold text-on-inverse-surface">
              <span>Our Policies</span>
              <ChevronDown
                className="h-4 w-4 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <ul className="pt-2 flex flex-col gap-1.5 font-body text-[12px] text-outline">
              <li>
                <Link href="/policies/returns" className="hover:text-on-inverse-surface">
                  Returns &amp; Breakage Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/shipping" className="hover:text-on-inverse-surface">
                  Shipping &amp; Delivery Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/privacy" className="hover:text-on-inverse-surface">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/policies/terms" className="hover:text-on-inverse-surface">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </details>

          <details className="group py-3" open>
            <summary className="flex cursor-pointer list-none items-center justify-between font-title text-[15px] font-semibold text-on-inverse-surface">
              <span>Customer Care</span>
              <ChevronDown
                className="h-4 w-4 transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <ul className="pt-2 flex flex-col gap-1.5 font-body text-[12px] text-outline">
              <li>
                <Link href="/" className="hover:text-on-inverse-surface">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-on-inverse-surface">
                  Shop All
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-on-inverse-surface">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-on-inverse-surface">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-on-inverse-surface">
                  Admin Panel
                </Link>
              </li>
            </ul>
          </details>

          <div className="py-3 flex flex-col gap-2">
            <h3 className="font-title text-[15px] font-semibold text-on-inverse-surface">
              Get in Touch
            </h3>
            <p className="font-body text-[12px] text-outline">
              Questions on an order or product care? Reach our team daily from 10
              AM – 8 PM.
            </p>
            <p className="font-mono text-[12px] text-on-inverse-surface">
              {settings.supportEmail}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label={settings.storeName}
                className="inline-flex items-center shrink-0"
              >
                <Image
                  src={BRAND_LOGO_DARK_PATH}
                  alt={settings.storeName}
                  width={140}
                  height={93}
                  loading="lazy"
                  className="h-14 md:h-10 w-auto object-contain mix-blend-screen"
                />
              </Link>
              <p className="font-body text-[12px] text-outline">
                © {settings.storeName} 2026
              </p>
            </div>
            <p className="font-body text-[12px] text-outline">
              Developed by{' '}
              <a
                href="https://devntomsolutions.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-on-inverse-surface transition-colors"
              >
                Devntom Solutions
              </a>
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-primary text-on-primary hover:bg-primary-container transition-colors"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
