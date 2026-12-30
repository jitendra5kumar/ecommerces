'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { StoreImage } from '@/components/ui/StoreImage';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Truck,
  Copy,
  Printer,
  Package,
  Store,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  Hash,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';

const TIMELINE_STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered'];

export function AdminOrderDetailClient({ orderId }) {
  const { orders, updateOrderStatus, showToast, dbSyncing } = useStore();
  const [tracking, setTracking] = useState({ trackingCarrier: '', trackingNumber: '' });

  const order = useMemo(
    () => orders.find((o) => o.id === orderId) || null,
    [orders, orderId]
  );

  useEffect(() => {
    if (!order) return;
    setTracking({
      trackingCarrier: order.trackingCarrier || '',
      trackingNumber: order.trackingNumber || '',
    });
  }, [order]);

  const statusColorClass = (status) => {
    const map = {
      Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Shipped: 'bg-blue-50 text-blue-700 border-blue-200',
      Processing: 'bg-amber-50 text-amber-700 border-amber-200',
      Pending: 'bg-slate-100 text-slate-700 border-slate-200',
      Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
    };
    return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const handleCopyAddress = (addr) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(addr);
    }
    showToast('Shipping address copied to clipboard!');
  };

  if (!order && dbSyncing) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] flex items-center justify-center">
        <div className="w-9 h-9 rounded-full border-2 border-slate-200 border-t-slate-900 animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F4F5F7] text-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-2xs">
          <Package className="w-7 h-7 text-slate-500" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Order Not Found</h1>
        <p className="text-sm text-slate-500 mt-1">
          We couldn’t locate order <strong>{orderId}</strong> in the database.
        </p>
        <Link
          href="/admin?tab=orders"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>
      </div>
    );
  }

  const currentStepIdx = TIMELINE_STEPS.indexOf(order.status);
  const totalUnits = order.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-slate-900">
      {/* Top Executive Command Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/admin?tab=orders"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 truncate">
              <span>Admin Studio</span>
              <span>/</span>
              <span>Orders</span>
              <span>/</span>
              <strong className="text-slate-900 font-mono">{order.id}</strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => typeof window !== 'undefined' && window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-slate-400 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5" /> Print Invoice
            </button>
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-gold-deep transition-colors whitespace-nowrap"
            >
              <Store className="w-3.5 h-3.5" /> Live Store <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Order Hero & Fulfillment Timeline Card */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                  <Hash className="w-3.5 h-3.5 text-slate-500" />
                  {order.id}
                </span>
                <span
                  className={`px-3 py-1 rounded-full border text-xs font-semibold ${statusColorClass(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2.5">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Placed on <strong className="text-slate-800">{order.placedAt || order.date}</strong>
                </span>
                <span>•</span>
                <span>
                  <strong className="text-slate-800">{totalUnits}</strong>{' '}
                  {totalUnits === 1 ? 'item' : 'items'}
                </span>
                <span>•</span>
                <span>
                  Total <strong className="text-slate-900">{formatPrice(order.total)}</strong>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="order-status-select" className="text-xs font-semibold text-slate-500">
                Update Status:
              </label>
              <select
                id="order-status-select"
                value={order.status}
                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-900 outline-none focus:border-slate-900 cursor-pointer"
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Visual Fulfillment Stepper */}
          {order.status === 'Cancelled' ? (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              <XCircle className="w-4 h-4 shrink-0" />
              <span>This order has been marked as Cancelled.</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {TIMELINE_STEPS.map((step, idx) => {
                const completed = currentStepIdx >= idx;
                const current = currentStepIdx === idx;
                return (
                  <div
                    key={step}
                    className={`p-3.5 rounded-xl border transition-all flex items-center gap-3 ${
                      current
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : completed
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-slate-50 border-slate-200/80 text-slate-400'
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          current ? 'text-emerald-400' : 'text-emerald-600'
                        }`}
                      />
                    ) : (
                      <Clock className="w-4 h-4 shrink-0" />
                    )}
                    <div>
                      <p className="text-[10px] uppercase tracking-wider opacity-75">
                        Step 0{idx + 1}
                      </p>
                      <p className="text-xs font-bold">{step}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateOrderStatus(order.id, order.status, tracking);
          }}
          className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 flex flex-col sm:flex-row sm:items-end gap-4 print:hidden"
        >
          {[
            ['trackingCarrier', 'Courier'],
            ['trackingNumber', 'Tracking number'],
          ].map(([key, label]) => (
            <label key={key} className="flex-1 text-xs font-bold text-slate-600">
              {label}
              <input
                value={tracking[key]}
                onChange={(e) => setTracking((prev) => ({ ...prev, [key]: e.target.value }))}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-normal outline-none focus:border-slate-900"
              />
            </label>
          ))}
          <button
            type="submit"
            disabled={dbSyncing}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            Save tracking
          </button>
        </form>

        {/* 3-Column Customer, Shipping Address & Billing/Payment */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Customer Profile */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-3">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              Customer Details
            </span>
            <div className="flex items-center gap-3 pt-1">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm shrink-0">
                {order.customerName?.charAt(0)?.toUpperCase() || 'C'}
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900 truncate">
                  {order.customerName}
                </h2>
                <p className="text-xs text-slate-500">{order.userId ? 'Has an account' : 'Ordered as a guest'}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <p className="flex items-center gap-2.5 break-all">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{order.customerEmail}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{order.customerPhone || 'Not provided'}</span>
              </p>
            </div>
          </div>

          {/* Shipping Destination */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold-deep" /> Shipping Address
              </span>
              <button
                type="button"
                onClick={() => handleCopyAddress(order.shippingAddress)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer transition-colors"
              >
                <Copy className="w-3 h-3" /> Copy
              </button>
            </div>

            {order.addressDetails ? (
              <div className="text-xs sm:text-sm text-slate-800 space-y-1 leading-relaxed pt-1">
                <p className="font-bold text-slate-900">{order.customerName}</p>
                <p>{order.addressDetails.street}</p>
                <p>
                  {order.addressDetails.city}, {order.addressDetails.state} —{' '}
                  <strong className="font-mono">{order.addressDetails.postalCode}</strong>
                </p>
                <p className="text-slate-500">{order.addressDetails.country}</p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed pt-1">
                {order.shippingAddress}
              </p>
            )}
          </div>

          {/* Billing & Payment */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-3 text-xs">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
              Payment & Fulfillment
            </span>
            <div className="space-y-2 pt-1">
              <p className="flex items-center gap-2.5 text-slate-800 font-semibold">
                <CreditCard className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  {order.paymentMethod}
                  {order.paymentStatus ? `, ${order.paymentStatus.toLowerCase()}` : ''}
                </span>
              </p>
              <p className="flex items-center gap-2.5 text-slate-700">
                <Truck className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{order.deliveryMethod || 'Standard Courier (3–5 Days)'}</span>
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100">
              <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                Billing Address
              </p>
              <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                {order.billingAddress || order.shippingAddress}
              </p>
            </div>
          </div>
        </section>

        {/* Line Items & Financial Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Order Line Items ({totalUnits})
              </h2>
              <span className="text-xs text-slate-500">{order.items.length} unique SKUs</span>
            </div>

            <div className="divide-y divide-slate-100">
              {order.items.map((it, idx) => (
                <div key={idx} className="px-6 py-4 flex items-center gap-4 hover:bg-slate-50/70">
                  {it.image && (
                    <div className="relative w-14 h-18 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/60 shrink-0">
                      <StoreImage
                        src={it.image}
                        alt={it.name}
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    {it.brand && (
                      <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                        {it.brand}
                      </p>
                    )}
                    <p className="text-sm font-bold text-slate-900 truncate">{it.name}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                        Color: {it.selectedColor}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                        Size: {it.selectedSize}
                      </span>
                      <span>
                        {formatPrice(it.price)} × <strong>{it.quantity}</strong>
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900 whitespace-nowrap">
                      {formatPrice(it.price * it.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
              Invoice Summary
            </h2>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  {formatPrice(order.subtotal ?? order.total)}
                </span>
              </div>

              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <span className="font-semibold">-{formatPrice(order.discount)}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-500">
                <span>Shipping & Handling</span>
                <span className="font-semibold text-slate-900">
                  {!order.shipping || order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}
                </span>
              </div>

              <div className="flex justify-between text-base font-bold text-slate-900 pt-3 border-t border-slate-200">
                <span>Grand Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
