import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface PolicyDoc {
  title: string;
  subtitle: string;
  updated: string;
  sections: { heading: string; body: string }[];
}

const POLICIES: Record<string, PolicyDoc> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How Homeware & Living collects, uses, and protects your order information.',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'When you place an order or submit an inquiry, we collect your name, email address, phone number, and delivery address solely to fulfill your parcel and provide order updates.',
      },
      {
        heading: 'Payment Security',
        body: 'Card payments are processed directly through SafePay encrypted sessions. Homeware & Living never stores raw card numbers or CVV codes on our servers.',
      },
      {
        heading: 'Data Inquiries',
        body: 'To update or delete your customer record, email care@homewareliving.com with your order number.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Guidelines governing purchases, pricing, and use of the Homeware & Living storefront.',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Pricing & Promotions',
        body: 'All prices are displayed in PKR (Rs.) with applicable sale discounts already reflected. Promotional pricing applies while seasonal clearance stock lasts.',
      },
      {
        heading: 'Order Acceptance',
        body: 'An order is confirmed once verified by our fulfillment team or authorized via SafePay. We reserve the right to cancel orders in the event of stock unavailability with an immediate full refund.',
      },
      {
        heading: 'Handcrafted Variations',
        body: 'Due to kiln firing and natural bamboo/linen sourcing, subtle glaze speckles or wood grain variations are inherent marks of craftsmanship.',
      },
    ],
  },
  shipping: {
    title: 'Shipping & Delivery Policy',
    subtitle: 'Nationwide dispatch timelines, courier rates, and breakage-protected packaging.',
    updated: 'December 2026',
    sections: [
      {
        heading: 'Dispatch & Transit Times',
        body: 'In-stock orders dispatch within 24 business hours and arrive within 3 to 5 business days across major cities nationwide.',
      },
      {
        heading: 'Delivery Charges',
        body: 'A flat Rs. 250 nationwide shipping fee applies to standard orders. Orders of Rs. 5,000 or more qualify for complimentary delivery.',
      },
      {
        heading: 'Protective Packaging',
        body: 'All stoneware, borosilicate glass, and ceramic lamps ship in double-walled corrugated boxes with molded recyclable inserts.',
      },
    ],
  },
  returns: {
    title: 'Return, Refund & Breakage Policy',
    subtitle: 'Our 48-hour breakage guarantee and 7-day unused item return process.',
    updated: 'December 2026',
    sections: [
      {
        heading: '48-Hour Breakage Guarantee',
        body: 'If any ceramic, glass, or lighting item arrives chipped or cracked, send a clear photo via our Contact page or WhatsApp within 48 hours of delivery and we will ship a free replacement immediately.',
      },
      {
        heading: 'Unused Item Returns',
        body: 'Unused items in original packaging may be returned or exchanged within 7 days of delivery. Contact care@homewareliving.com to schedule courier pickup.',
      },
      {
        heading: 'Refund Processing',
        body: 'Approved SafePay refunds are issued back to the original card within 5–7 business days. COD order refunds are transferred via bank transfer or store credit.',
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = POLICIES[slug];
  if (!doc) return { title: 'Policy Not Found' };
  return {
    title: doc.title,
    description: doc.subtitle,
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = POLICIES[slug];
  if (!doc) notFound();

  return (
    <>
      <section className="bg-cream-surface py-8 md:py-12 border-b border-outline-variant">
        <div className="mx-auto max-w-4xl px-4 md:px-6 flex flex-col gap-2">
          <span className="font-label text-[11px] font-semibold uppercase tracking-wider text-primary">
            Store Policy · Updated {doc.updated}
          </span>
          <h1 className="font-display text-[30px] md:text-[40px] text-on-cream-surface">
            {doc.title}
          </h1>
          <p className="font-body text-[14px] md:text-[16px] text-on-surface-variant">
            {doc.subtitle}
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl px-4 md:px-6 py-8 md:py-12 flex flex-col gap-6">
        <div className="flex flex-wrap gap-2 pb-2 border-b border-outline-variant">
          {Object.entries(POLICIES).map(([key, item]) => (
            <Link
              key={key}
              href={`/policies/${key}`}
              className={`rounded-md px-3 py-1.5 font-label text-[12px] font-semibold transition-colors ${
                key === slug
                  ? 'bg-primary text-on-primary'
                  : 'border border-outline-variant bg-surface text-on-surface hover:border-primary'
              }`}
            >
              {item.title}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-6">
          {doc.sections.map((sec) => (
            <article
              key={sec.heading}
              className="rounded-lg border border-outline-variant bg-surface p-5 md:p-6 flex flex-col gap-2"
            >
              <h2 className="font-headline text-[22px] text-on-surface">
                {sec.heading}
              </h2>
              <p className="font-body text-[14px] md:text-[15px] leading-[22px] text-on-surface-variant">
                {sec.body}
              </p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
