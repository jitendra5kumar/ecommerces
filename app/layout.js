import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { StoreShell } from '@/components/layout/StoreShell';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata = {
  title: {
    default: 'MAISON VÉRA | Architectural Luxury Fashion, Footwear & Living Objects',
    template: '%s | MAISON VÉRA',
  },
  description:
    'Discover Maison Véra — tailored cashmere outerwear, engineered performance footwear, Tuscan leather goods, Swiss automatic timepieces, and sculptural home objects.',
  keywords: [
    'Maison Vera',
    'luxury ecommerce',
    'cashmere overcoat',
    'minimalist sneakers',
    'leather tote',
    'modern furniture',
    'automatic watches',
  ],
  openGraph: {
    title: 'MAISON VÉRA — Architectural Luxury & Modern Essentials',
    description:
      'Shop seasonal tailored apparel, Italian leather bags, performance footwear, horology, and botanical fragrance.',
    type: 'website',
    locale: 'en_US',
    siteName: 'MAISON VÉRA',
  },
  icons: {
    icon: '/icon.svg',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="antialiased selection:bg-[#121212] selection:text-[#FAF8F5]">
        <StoreProvider>
          <StoreShell>{children}</StoreShell>
        </StoreProvider>
      </body>
    </html>
  );
}
