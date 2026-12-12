import { Suspense } from 'react';
import { ShopClient } from '@/components/shop/ShopClient';
import { PageLoader } from '@/components/ui/LoadingState';

export const metadata = {
  title: 'Shop Complete Collection',
  description:
    'Filter and explore Maison Véra outerwear, footwear, Tuscan leather goods, Swiss timepieces, home objects, and botanical fragrance.',
};

export default function ShopPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading collection..." />}>
      <ShopClient />
    </Suspense>
  );
}
