import type { Metadata } from 'next';
import { Alatsi, Instrument_Sans, Spline_Sans_Mono } from 'next/font/google';
import { StoreProvider } from '@/components/StoreProvider';
import { StoreShell } from '@/components/StoreShell';
import { listCategories, getStoreSettings } from '@/lib/data-store';
import { BRAND_LOGO_PATH } from '@/lib/seed-data';
import { getSiteUrl } from '@/lib/site-url';
import './globals.css';

const alatsi = Alatsi({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-alatsi',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

const splineMono = Spline_Sans_Mono({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-spline-mono',
  display: 'swap',
});

const appUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Homeware & Living — Style Your Home Your Way',
    template: '%s | Homeware & Living',
  },
  description:
    'Discover handcrafted stoneware, borosilicate drinkware, enameled cookware, pantry storage, and warm home lighting delivered nationwide.',
  icons: {
    icon: BRAND_LOGO_PATH,
    apple: BRAND_LOGO_PATH,
  },
  openGraph: {
    title: 'Homeware & Living — Style Your Home Your Way',
    description:
      'Discover handcrafted stoneware, borosilicate drinkware, enameled cookware, pantry storage, and warm home lighting delivered nationwide.',
    type: 'website',
    siteName: 'Homeware & Living',
    images: [
      {
        url: BRAND_LOGO_PATH,
        alt: 'Homeware & Living — Style your home your way',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Homeware & Living — Style Your Home Your Way',
    description:
      'Handcrafted stoneware, borosilicate glassware, enameled cookware, and warm living accents.',
    images: [BRAND_LOGO_PATH],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, categories] = await Promise.all([
    getStoreSettings(),
    listCategories(),
  ]);

  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: settings.storeName,
        url: siteUrl,
        logo: `${siteUrl}${BRAND_LOGO_PATH}`,
        email: settings.supportEmail,
        description: settings.tagline,
      },
      {
        '@type': 'WebSite',
        name: settings.storeName,
        url: siteUrl,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${siteUrl}/shop?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${alatsi.variable} ${instrumentSans.variable} ${splineMono.variable}`}
    >
      <body suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <StoreProvider
          initialSettings={settings}
          initialCategories={categories}
        >
          <StoreShell>{children}</StoreShell>
        </StoreProvider>
      </body>
    </html>
  );
}
