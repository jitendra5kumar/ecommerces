'use client';

import React, { useMemo, useState, use } from 'react';
import Link from 'next/link';
import { StoreImage } from '@/components/ui/StoreImage';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Truck,
  Package,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';
import { StatusHistory } from '@/components/ui/StatusHistory';

export default function AccountOrderDetailPage({ params }) {
  const resolved = use(params);
  const orderId = resolved?.id;
  const { orders, authReady, dbSyncing, cancelOrder, user } = useStore();
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const order = useMemo(
    () => orders.find((o) => o.id === orderId) || null,
    [orders, orderId]
  );

  const statusBadge = (status) => {
    const map = {
      Delivered: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      Shipped: 'bg-blue-100 text-blue-800 border-blue-200',
      Processing: 'bg-amber-100 text-amber-800 border-amber-200',
      Pending: 'bg-neutral-100 text-neutral-700 border-neutral-200',
      Cancelled: 'bg-red-100 text-red-700 border-red-200',
    };
    return map[status] || 'bg-neutral-100 text-neutral-800 border-neutral-200';
  };

  if (!authReady || (dbSyncing && !order)) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-beige border-t-charcoal animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Package className="w-10 h-10 text-muted mx-auto mb-3" />
        <h1 className="font-editorial text-3xl font-semibold text-charcoal">
          Order Not Found
        </h1>
        <Link
          href="/account"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-beige hover:border-charcoal text-xs font-semibold text-charcoal transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to My Orders
        </Link>
      </div>

      <section className="bg-white border border-beige p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-charcoal">
              Order {order.id}
            </h1>
            <span
              className={`px-3 py-1 rounded-full border text-xs font-semibold ${statusBadge(
                order.status
              )}`}
            >
              {order.status}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Placed on <strong className="text-charcoal">{order.placedAt || order.date}</strong>
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-muted">{order.paymentStatus === 'Due on delivery' && order.status !== 'Cancelled' ? 'To pay on delivery' : 'Total'}</p>
          <p className="font-editorial text-3xl font-bold text-charcoal">
            {formatPrice(order.total)}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-beige p-6 space-y-2.5 text-xs sm:text-sm">
          <span className="text-[11px] uppercase tracking-[0.18em] text-gold-deep font-semibold">
            Recipient Details
          </span>
          <p className="text-base font-bold text-charcoal">{order.customerName}</p>
          <p className="flex items-center gap-2 text-muted break-all">
            <Mail className="w-4 h-4 text-muted shrink-0" />
            <span>{order.customerEmail}</span>
          </p>
          {order.customerPhone && (
            <p className="flex items-center gap-2 text-muted">
              <Phone className="w-4 h-4 text-muted shrink-0" />
              <span>{order.customerPhone}</span>
            </p>
          )}
        </div>

        <div className="bg-white border border-beige p-6 space-y-2.5 text-xs sm:text-sm">
          <span className="text-[11px] uppercase tracking-[0.18em] text-gold-deep font-semibold flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> Shipping Address
          </span>
          {order.addressDetails ? (
            <div className="text-charcoal space-y-1 leading-relaxed">
              <p className="font-semibold">{order.addressDetails.street}</p>
              <p>
                {order.addressDetails.city}, {order.addressDetails.state} —{' '}
                <strong>{order.addressDetails.postalCode}</strong>
              </p>
              <p className="text-muted">{order.addressDetails.country}</p>
            </div>
          ) : (
            <p className="text-charcoal leading-relaxed">{order.shippingAddress}</p>
          )}
        </div>

        <div className="bg-white border border-beige p-6 space-y-2.5 text-xs sm:text-sm">
          <span className="text-[11px] uppercase tracking-[0.18em] text-gold-deep font-semibold">
            Payment & Delivery
          </span>
          <p className="flex items-center gap-2 text-charcoal font-medium">
            <CreditCard className="w-4 h-4 text-muted shrink-0" />
            <span>{order.paymentMethod}</span>
          </p>
          <p className="flex items-center gap-2 text-charcoal">
            <Truck className="w-4 h-4 text-muted shrink-0" />
            <span>{order.deliveryMethod || 'Standard Courier (3–5 Days)'}</span>
          </p>
          <div className="pt-2 border-t border-sand">
            <p className="text-[11px] uppercase tracking-wider text-muted font-semibold">
              Billing Address
            </p>
            <p className="text-xs text-charcoal mt-0.5 leading-relaxed">
              {order.billingAddress || order.shippingAddress}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-beige p-6 space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-charcoal">
            Ordered Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <div className="divide-y divide-sand">
            {order.items.map((it, idx) => (
              <div key={idx} className="py-4 first:pt-1 last:pb-1 flex items-center gap-4">
                {it.image && (
                  <div className="relative w-16 h-20 overflow-hidden bg-sand shrink-0">
                    <StoreImage
                      src={it.image}
                      alt={it.name}
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-charcoal truncate">
                    {it.name}
                  </p>
                  <p className="text-xs text-muted mt-1">
                    Color: <strong>{it.selectedColor}</strong> • Size:{' '}
                    <strong>{it.selectedSize}</strong> • Qty: <strong>{it.quantity}</strong> ×{' '}
                    {formatPrice(it.price)}
                  </p>
                </div>
                <span className="text-sm sm:text-base font-bold text-charcoal whitespace-nowrap">
                  {formatPrice(it.price * it.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white border border-beige p-6 space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-charcoal pb-2 border-b border-sand">
            Payment Summary
          </h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="font-semibold text-charcoal">
                {formatPrice(order.subtotal ?? order.total)}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span className="font-semibold">-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span className="font-semibold text-charcoal">
                {!order.shipping || order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-charcoal pt-3 border-t border-beige">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </aside>
      </section>

      {(order.trackingNumber || order.statusHistory?.length > 0) && (
        <section className="bg-white border border-beige p-6">
          <h2 className="font-editorial text-2xl font-semibold">Tracking</h2>
          {order.trackingNumber && (
            <p className="mt-2 text-sm">
              {order.trackingCarrier || 'Courier'}: <strong>{order.trackingNumber}</strong>
            </p>
          )}
          <StatusHistory history={order.statusHistory} />
        </section>
      )}

      {user && order.userId && ['Pending', 'Processing'].includes(order.status) && (
        <section className="flex flex-wrap items-center gap-3">
          {confirming ? (
            <>
              <p className="text-sm">Cancel this order? This cannot be undone.</p>
              <button
                type="button"
                disabled={cancelling}
                onClick={async () => {
                  setCancelling(true);
                  await cancelOrder(order.id);
                  setCancelling(false);
                  setConfirming(false);
                }}
                className="btn btn-primary"
              >
                {cancelling ? 'Cancelling…' : 'Yes, cancel it'}
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="btn btn-outline">
                Keep my order
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className="btn btn-outline">
              Cancel order
            </button>
          )}
        </section>
      )}
    </div>
  );
}
