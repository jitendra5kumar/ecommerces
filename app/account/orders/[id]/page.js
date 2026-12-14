'use client';

import React, { useMemo, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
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

export default function AccountOrderDetailPage({ params }) {
  const resolved = use(params);
  const orderId = resolved?.id;
  const { orders, hydrated } = useStore();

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

  if (!hydrated) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#E6E1D9] border-t-[#121212] animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Package className="w-10 h-10 text-[#66625B] mx-auto mb-3" />
        <h1 className="font-editorial text-3xl font-semibold text-[#121212]">
          Order Not Found
        </h1>
        <Link
          href="/account"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest"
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E6E1D9] hover:border-[#121212] text-xs font-semibold text-[#121212] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to My Orders
        </Link>
      </div>

      <section className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#121212]">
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
          <p className="text-xs sm:text-sm text-[#66625B] mt-1">
            Placed on <strong className="text-[#121212]">{order.placedAt || order.date}</strong>
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-xs text-[#66625B]">Total Paid</p>
          <p className="font-editorial text-3xl font-bold text-[#121212]">
            {formatPrice(order.total)}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-2.5 text-xs sm:text-sm">
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#B8502E] font-semibold">
            Recipient Details
          </span>
          <p className="text-base font-bold text-[#121212]">{order.customerName}</p>
          <p className="flex items-center gap-2 text-[#4E4B45] break-all">
            <Mail className="w-4 h-4 text-[#66625B] shrink-0" />
            <span>{order.customerEmail}</span>
          </p>
          {order.customerPhone && (
            <p className="flex items-center gap-2 text-[#4E4B45]">
              <Phone className="w-4 h-4 text-[#66625B] shrink-0" />
              <span>{order.customerPhone}</span>
            </p>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-2.5 text-xs sm:text-sm">
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#B8502E] font-semibold flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> Shipping Address
          </span>
          {order.addressDetails ? (
            <div className="text-[#121212] space-y-1 leading-relaxed">
              <p className="font-semibold">{order.addressDetails.street}</p>
              <p>
                {order.addressDetails.city}, {order.addressDetails.state} —{' '}
                <strong>{order.addressDetails.postalCode}</strong>
              </p>
              <p className="text-[#66625B]">{order.addressDetails.country}</p>
            </div>
          ) : (
            <p className="text-[#121212] leading-relaxed">{order.shippingAddress}</p>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-2.5 text-xs sm:text-sm">
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#B8502E] font-semibold">
            Payment & Delivery
          </span>
          <p className="flex items-center gap-2 text-[#121212] font-medium">
            <CreditCard className="w-4 h-4 text-[#66625B] shrink-0" />
            <span>{order.paymentMethod}</span>
          </p>
          <p className="flex items-center gap-2 text-[#121212]">
            <Truck className="w-4 h-4 text-[#66625B] shrink-0" />
            <span>{order.deliveryMethod || 'Standard Courier (3–5 Days)'}</span>
          </p>
          <div className="pt-2 border-t border-[#F3EFEA]">
            <p className="text-[11px] uppercase tracking-wider text-[#66625B] font-semibold">
              Billing Address
            </p>
            <p className="text-xs text-[#121212] mt-0.5 leading-relaxed">
              {order.billingAddress || order.shippingAddress}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
            Ordered Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <div className="divide-y divide-[#F3EFEA]">
            {order.items.map((it, idx) => (
              <div key={idx} className="py-4 first:pt-1 last:pb-1 flex items-center gap-4">
                {it.image && (
                  <div className="relative w-16 h-20 rounded-2xl overflow-hidden bg-[#F3EFEA] shrink-0">
                    <Image
                      src={it.image}
                      alt={it.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-semibold text-[#121212] truncate">
                    {it.name}
                  </p>
                  <p className="text-xs text-[#66625B] mt-1">
                    Color: <strong>{it.selectedColor}</strong> • Size:{' '}
                    <strong>{it.selectedSize}</strong> • Qty: <strong>{it.quantity}</strong> ×{' '}
                    {formatPrice(it.price)}
                  </p>
                </div>
                <span className="text-sm sm:text-base font-bold text-[#121212] whitespace-nowrap">
                  {formatPrice(it.price * it.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white rounded-3xl border border-[#E6E1D9] p-6 space-y-3">
          <h2 className="font-editorial text-2xl font-semibold text-[#121212] pb-2 border-b border-[#F3EFEA]">
            Payment Summary
          </h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-[#66625B]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#121212]">
                {formatPrice(order.subtotal ?? order.total)}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span className="font-semibold">-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#66625B]">
              <span>Shipping</span>
              <span className="font-semibold text-[#121212]">
                {!order.shipping || order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-bold text-[#121212] pt-3 border-t border-[#E6E1D9]">
              <span>Total Paid</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
