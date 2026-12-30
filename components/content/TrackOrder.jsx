'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { orderService } from '@/services/api';
import { StatusHistory } from '@/components/ui/StatusHistory';
import { formatPrice } from '@/utils/formatters';

export function TrackOrder() {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setError('');
    setOrder(null);
    try {
      setOrder((await orderService.track(values)).order);
    } catch (err) {
      setError(err?.response?.data?.message || 'We could not look that up. Please try again.');
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-10 items-start">
      <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-5 space-y-5 bg-white border border-beige p-6 sm:p-8">
        <div>
          <label htmlFor="track-number" className="field-label">
            Order number, such as ORD-12345678
          </label>
          <input id="track-number" autoComplete="off" required {...register('orderNumber')} className="field" />
        </div>
        <div>
          <label htmlFor="track-email" className="field-label">
            Email used for the order
          </label>
          <input id="track-email" type="email" autoComplete="email" required {...register('email')} className="field" />
        </div>
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary min-h-12 w-full">
          {isSubmitting ? 'Looking…' : 'Track order'}
        </button>
      </form>
      {order && (
        <section aria-live="polite" className="lg:col-span-6 lg:col-start-7">
          <h2 className="font-editorial text-3xl font-semibold">{order.status}</h2>
          <p className="mt-2 text-sm text-muted">
            Order {order.id}, placed {order.placedAt}. {order.deliveryMethod}.
          </p>
          {order.trackingNumber && (
            <p className="mt-3 text-sm">
              {order.trackingCarrier || 'Courier'}: <strong>{order.trackingNumber}</strong>
            </p>
          )}
          <StatusHistory history={order.statusHistory} />
          <ul className="mt-6 border-t border-beige text-sm">
            {order.items.map((i, n) => (
              <li key={n} className="py-3 border-b border-beige">
                {i.quantity} × {i.name} ({i.selectedSize}, {i.selectedColor})
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm font-semibold">Total {formatPrice(order.total)}</p>
        </section>
      )}
    </div>
  );
}
