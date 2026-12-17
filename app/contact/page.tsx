import type { Metadata } from 'next';
import { LuArrowUpRight as ArrowUpRight, LuMail as Mail } from 'react-icons/lu';
import { FaWhatsapp as MessageCircle } from 'react-icons/fa';
import { ContactFormClient } from '@/components/ContactFormClient';
import { NewsletterBand } from '@/components/NewsletterBand';
import { getStoreSettings } from '@/lib/data-store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get help with an order, breakage replacement, or product dimensions via WhatsApp, email, or our customer care inquiry form.',
};

export default async function ContactPage() {
  const settings = await getStoreSettings();

  return (
    <>
      {/* Contact Hero */}
      <section className="bg-cream-surface py-8 md:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col gap-2">
          <span className="font-label text-[11px] md:text-[12px] font-semibold uppercase tracking-wider text-primary">
            Customer Care &amp; Order Help
          </span>
          <h1 className="font-display text-[30px] md:text-[44px] leading-[36px] md:leading-[50px] text-on-cream-surface">
            We’re here to help
          </h1>
          <p className="font-body text-[14px] md:text-[16px] leading-[21px] md:leading-[24px] text-on-surface-variant max-w-prose text-pretty">
            Questions about an order, product dimensions, or a damaged parcel?
            Message us directly or chat on WhatsApp for quick support.
          </p>
        </div>
      </section>

      {/* 2-Column Split: Support Channels + Inquiry Form */}
      <section className="mx-auto w-full max-w-7xl px-4 md:px-6 py-8 md:py-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5 flex flex-col gap-3">
          <a
            href={`https://wa.me/${settings.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface p-4 md:p-6 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-full bg-sale-tint text-on-sale-tint">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-title text-[15px] md:text-[18px] font-semibold text-on-surface">
                  WhatsApp Support
                </h2>
                <p className="font-body text-[12px] text-on-surface-variant">
                  Instant order &amp; delivery help · 10 AM – 8 PM
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
          </a>

          <a
            href={`mailto:${settings.supportEmail}`}
            className="flex items-center justify-between gap-3 rounded-md border border-outline-variant bg-surface p-4 md:p-6 hover:border-primary transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 md:h-12 md:w-12 shrink-0 items-center justify-center rounded-full bg-cream-surface text-on-surface">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-title text-[15px] md:text-[18px] font-semibold text-on-surface">
                  Direct Email
                </h2>
                <p className="font-mono text-[12px] text-on-surface-variant break-all">
                  {settings.supportEmail}
                </p>
              </div>
            </div>
            <ArrowUpRight
              className="h-5 w-5 text-on-surface-variant shrink-0"
              aria-hidden="true"
            />
          </a>

          <div className="rounded-md border border-outline-variant bg-surface-container-low p-4 md:p-6 flex flex-col gap-1">
            <h3 className="font-title text-[15px] font-semibold text-on-surface">
              Breakage Guarantee
            </h3>
            <p className="font-body text-[13px] leading-[19px] text-on-surface-variant text-pretty">
              If any ceramic or glass item arrives chipped or cracked, send a
              photo within 48 hours and we will ship a free replacement.
            </p>
          </div>
        </div>

        <div className="md:col-span-7 rounded-lg border border-outline-variant bg-surface p-5 md:p-6 flex flex-col gap-4">
          <div>
            <h2 className="font-headline text-[24px] leading-[30px] text-on-surface">
              Send us a message
            </h2>
            <p className="font-body text-[13px] md:text-[14px] text-on-surface-variant">
              We reply to all inquiries within 1 business day.
            </p>
          </div>
          <ContactFormClient />
        </div>
      </section>

      <NewsletterBand />
    </>
  );
}
