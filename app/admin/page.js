import { Suspense } from 'react';
import { AdminClient } from '@/components/admin/AdminClient';
import { PageLoader } from '@/components/ui/LoadingState';

export const metadata = {
  robots: { index: false, follow: false },
  title: 'Admin Studio Dashboard',
  description:
    'Manage Maison Véra products, categories, orders, customers, promo codes, inventory, and live storefront settings.',
};

export default function AdminPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading Admin Studio..." />}>
      <AdminClient />
    </Suspense>
  );
}
