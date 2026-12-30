import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { StoreShell } from '@/components/layout/StoreShell';
import { Analytics } from '@/components/layout/Analytics';
import { JsonLd } from '@/components/content/JsonLd';
import { getCatalog, toCardProduct } from '@/lib/catalog';
import { SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const revalidate = 60;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | Sarees, Kurtis & Everyday Fashion`, template: `%s | ${SITE_NAME}` },
  description:
    'Shop sarees, kurtis and menswear at Maison Véra. Clear prices, cash on delivery and easy order tracking.',
  openGraph: { siteName: SITE_NAME, type: 'website', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/icon.svg' },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
};

export const viewport = { themeColor: '#F7F5F0' };

export default async function RootLayout({ children }) {
  const { products, ...catalog } = await getCatalog();
  const { supportEmail, supportPhone } = catalog.settings;

  return (
    <html lang="en-IN" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="antialiased">
        <JsonLd
          data={[
            {
              '@type': 'Organization',
              '@id': absoluteUrl('/#organization'),
              name: SITE_NAME,
              url: SITE_URL,
              logo: absoluteUrl('/icon.svg'),
              ...(supportEmail || supportPhone
                ? {
                    contactPoint: {
                      '@type': 'ContactPoint',
                      contactType: 'customer service',
                      ...(supportEmail ? { email: supportEmail } : {}),
                      ...(supportPhone ? { telephone: supportPhone } : {}),
                    },
                  }
                : {}),
            },
            {
              '@type': 'WebSite',
              name: SITE_NAME,
              url: SITE_URL,
              publisher: { '@id': absoluteUrl('/#organization') },
            },
          ]}
        />
        <StoreProvider initialCatalog={{ ...catalog, products: products.map(toCardProduct) }}>
          <StoreShell>{children}</StoreShell>
        </StoreProvider>
        <Analytics />
      </body>
    </html>
  );
}
