import { AdminOrderDetailClient } from '@/components/admin/AdminOrderDetailClient';

export const metadata = {
  robots: { index: false, follow: false },
  title: 'Order Details | Admin Studio',
  description: 'View complete order items, payment summary, and shipping address details.',
};

export default async function AdminOrderDetailPage({ params }) {
  const resolved = await params;
  return <AdminOrderDetailClient orderId={resolved.id} />;
}
