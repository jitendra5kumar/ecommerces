'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { StoreImage } from '@/components/ui/StoreImage';
import { useForm } from 'react-hook-form';
import {
  Check,
  CheckCircle2,
  Tag,
  MapPin,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';
import { trackEvent } from '@/lib/analytics';

export default function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    shippingCost,
    discountAmount,
    cartTotal,
    shippingMethod,
    setShippingMethod,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    user,
    addresses,
    placeOrder,
    settings,
    hydrated,
    couponError,
  } = useStore();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [submitError, setSubmitError] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoMsg, setPromoMsg] = useState(null);
  const [completed, setCompleted] = useState(null);
  const completedOrder = completed?.order;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      firstName: user?.name?.split(' ')[0] || defaultAddr?.fullName?.split(' ')[0] || '',
      lastName:
        user?.name?.split(' ').slice(1).join(' ') ||
        defaultAddr?.fullName?.split(' ').slice(1).join(' ') ||
        '',
      email: user?.email || '',
      phone: user?.phone || defaultAddr?.phone || '',
      address: defaultAddr?.street || '',
      city: defaultAddr?.city || '',
      state: defaultAddr?.state || '',
      postalCode: defaultAddr?.postalCode || '',
      country: defaultAddr?.country || 'India',
      billingAddress: '',
      billingCity: '',
      billingPostalCode: '',
    },
  });

  // The account arrives after the first render, so fill any field the shopper has not typed in yet.
  useEffect(() => {
    if (!user) return;
    const typed = getValues();
    const [first = '', ...rest] = (defaultAddr?.fullName || user.name || '').split(' ');
    const known = {
      firstName: first,
      lastName: rest.join(' '),
      email: user.email,
      phone: defaultAddr?.phone || user.phone,
      address: defaultAddr?.street,
      city: defaultAddr?.city,
      state: defaultAddr?.state,
      postalCode: defaultAddr?.postalCode,
    };
    const next = { ...typed };
    Object.entries(known).forEach(([key, value]) => {
      if (!typed[key] && value) next[key] = value;
    });
    reset(next);
  }, [user, defaultAddr, reset, getValues]);

  const beganRef = useRef(false);
  useEffect(() => {
    if (beganRef.current || !hydrated || cart.length === 0) return;
    beganRef.current = true;
    trackEvent('begin_checkout', { items: cart, value: cartTotal });
  }, [hydrated, cart, cartTotal]);

  const handleSelectSavedAddress = (addr) => {
    const parts = addr.fullName.split(' ');
    setValue('firstName', parts[0] || '');
    setValue('lastName', parts.slice(1).join(' ') || '');
    setValue('phone', addr.phone || '');
    setValue('address', addr.street || '');
    setValue('city', addr.city || '');
    setValue('state', addr.state || '');
    setValue('postalCode', addr.postalCode || '');
    setValue('country', addr.country || 'India');
  };

  const handlePromoApply = (e) => {
    e.preventDefault();
    const res = applyCoupon(promoCode);
    setPromoMsg(res);
    if (res.success) setPromoCode('');
  };

  const onSubmitOrder = async (values) => {
    setSubmitError('');
    try {
      setCompleted(await placeOrder({ ...values, sameAsShipping, paymentMethod: 'cod' }));
      window.scrollTo({ top: 0 });
    } catch (err) {
      setSubmitError(err.message);
    }
  };

  // Order Confirmation View
  if (completedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-22">
        <div className="bg-white border border-beige p-8 sm:p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="text-xs uppercase tracking-[0.22em] text-gold-deep font-semibold">
            Order received
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-charcoal mt-1">
            Thank you, {completedOrder.customerName.split(' ')[0]}
          </h1>
          <p className="text-sm text-muted mt-2 max-w-md mx-auto">
            Order <strong className="text-charcoal">{completedOrder.id}</strong> is with us.{' '}
            {completed.emailed
              ? `A confirmation is on its way to ${completedOrder.customerEmail}.`
              : 'Please keep this number so you can track it.'}
          </p>

          <div className="mt-8 bg-ivory border border-beige p-6 text-left space-y-4">
            <div className="flex flex-wrap justify-between gap-4 text-xs pb-4 border-b border-beige">
              <div>
                <p className="text-muted uppercase tracking-wider">Order Reference</p>
                <p className="font-bold text-sm text-charcoal mt-0.5">{completedOrder.id}</p>
              </div>
              <div>
                <p className="text-muted uppercase tracking-wider">Payment</p>
                <p className="font-semibold text-sm text-charcoal mt-0.5">
                  {completedOrder.paymentMethod}
                </p>
              </div>
              <div>
                <p className="text-muted uppercase tracking-wider">To pay on delivery</p>
                <p className="font-bold text-sm text-charcoal mt-0.5">
                  {formatPrice(completedOrder.total)}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted uppercase tracking-wider">
                Delivery Destination
              </p>
              <p className="text-sm text-charcoal mt-0.5">{completedOrder.shippingAddress}</p>
            </div>

            <div className="space-y-2.5 pt-2">
              {completedOrder.items.map((it, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <span className="text-charcoal">
                    {it.quantity}× {it.name} ({it.selectedSize}, {it.selectedColor})
                  </span>
                  <span className="font-semibold">{formatPrice(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href={user ? `/account/orders/${completedOrder.id}` : '/track-order'}
              className="px-7 py-3.5 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest hover:bg-charcoal-soft"
            >
              Track this order
            </Link>
            <Link
              href="/shop"
              className="px-7 py-3.5 border border-beige bg-ivory text-charcoal text-xs font-semibold uppercase tracking-widest hover:border-charcoal"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!hydrated) return <div className="min-h-[60vh]" />;

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-sand flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-6 h-6 text-muted" />
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold">
          Your bag is empty
        </h1>
        <p className="text-sm text-muted mt-2">
          Add something you like, then come back here.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 px-7 py-3.5 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest"
        >
          Go to the shop <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex items-center justify-between pb-8 border-b border-beige">
        <div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-charcoal mt-1">
            Checkout
          </h1>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmitOrder)}
        noValidate
        className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        {/* Left: Customer, Shipping, Billing, Delivery & Payment */}
        <div className="lg:col-span-7 space-y-8">
          {/* Saved Address Quick Selector */}
          {addresses.length > 0 && (
            <div className="bg-white border border-beige p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted mb-3 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-gold-deep" /> Use a saved address
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr)}
                    className="text-left p-3.5 border border-beige hover:border-charcoal bg-ivory transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-bold text-charcoal">{addr.label}</p>
                    <p className="text-xs text-muted truncate mt-0.5">{addr.street}</p>
                    <p className="text-[11px] text-muted">
                      {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 1. Customer Information */}
          <section className="bg-white border border-beige p-6 sm:p-8 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-charcoal">
              Your details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="co-firstName" className="field-label">
                  First Name *
                </label>
                <input
                  id="co-firstName"
                  autoComplete="given-name"
                  type="text"
                  {...register('firstName', { required: 'First name is required.' })}
                  className="field"
                />
                {errors.firstName && (
                  <p className="text-xs text-red-600 mt-1">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-lastName" className="field-label">
                  Last Name *
                </label>
                <input
                  id="co-lastName"
                  autoComplete="family-name"
                  type="text"
                  {...register('lastName', { required: 'Last name is required.' })}
                  className="field"
                />
                {errors.lastName && (
                  <p className="text-xs text-red-600 mt-1">{errors.lastName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-email" className="field-label">
                  Email Address *
                </label>
                <input
                  id="co-email"
                  autoComplete="email"
                  type="email"
                  {...register('email', {
                    required: 'Email is required.',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email.' },
                  })}
                  className="field"
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="co-phone" className="field-label">
                  Phone Number *
                </label>
                <input
                  id="co-phone"
                  autoComplete="tel"
                  type="tel"
                  {...register('phone', { 
                    required: 'Phone number is required for courier updates.',
                    pattern: { value: /(?:\d\D*){7,}/, message: 'Enter a valid phone number.' },
                  })}
                  className="field"
                />
                {errors.phone && (
                  <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* 2. Shipping & Billing Address */}
          <section className="bg-white border border-beige p-6 sm:p-8 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-charcoal">
              Delivery address
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="co-address" className="field-label">
                  Street Address & Suite *
                </label>
                <input
                  id="co-address"
                  autoComplete="street-address"
                  type="text"
                  placeholder="House number, street, area"
                  {...register('address', { required: 'Street address is required.' })}
                  className="field"
                />
                {errors.address && (
                  <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="co-city" className="field-label">
                    City *
                  </label>
                  <input
                  id="co-city"
                  autoComplete="address-level2"
                    type="text"
                    {...register('city', { required: 'City is required.' })}
                    className="field"
                  />
                  {errors.city && (
                    <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="co-state" className="field-label">
                    State / Region *
                  </label>
                  <input
                  id="co-state"
                  autoComplete="address-level1"
                    type="text"
                    {...register('state', { required: 'State/Region is required.' })}
                    className="field"
                  />
                  {errors.state && (
                    <p className="text-xs text-red-600 mt-1">{errors.state.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="co-postalCode" className="field-label">
                    Postal Code *
                  </label>
                  <input
                  id="co-postalCode"
                  autoComplete="postal-code"
                    type="text"
                    {...register('postalCode', { required: 'Postal code is required.' })}
                    className="field"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-red-600 mt-1">{errors.postalCode.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="co-country" className="field-label">
                  Country
                </label>
                <select
                  id="co-country"
                  autoComplete="country-name"
                  {...register('country')}
                  className="field"
                >
                  <option value="India">India</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="France">France</option>
                  <option value="Canada">Canada</option>
                  <option value="Japan">Japan</option>
                  <option value="Germany">Germany</option>
                  <option value="Australia">Australia</option>
                </select>
              </div>
            </div>

            {/* Billing Address Toggle */}
            <div className="pt-3 border-t border-sand">
              <label className="inline-flex items-center gap-2.5 text-sm text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsShipping}
                  onChange={(e) => setSameAsShipping(e.target.checked)}
                  className="w-4 h-4 accent-charcoal"
                />
                <span>Billing address is the same</span>
              </label>

              {!sameAsShipping && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                  <div className="sm:col-span-3">
                    <label htmlFor="co-billingAddress" className="field-label">
                      Billing Street Address *
                    </label>
                    <input
                  id="co-billingAddress"
                  autoComplete="billing street-address"
                      type="text"
                      {...register('billingAddress', {
                        required: !sameAsShipping ? 'Billing street is required.' : false,
                      })}
                      className="field"
                    />
                    {errors.billingAddress && (
                      <p className="text-xs text-red-600 mt-1">{errors.billingAddress.message}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="co-billingCity" className="field-label">
                      Billing City *
                    </label>
                    <input
                  id="co-billingCity"
                  autoComplete="billing address-level2"
                      type="text"
                      {...register('billingCity', {
                        required: !sameAsShipping ? 'Billing city is required.' : false,
                      })}
                      className="field"
                    />
                  </div>
                  <div>
                    <label htmlFor="co-billingPostalCode" className="field-label">
                      Postal Code *
                    </label>
                    <input
                  id="co-billingPostalCode"
                  autoComplete="billing postal-code"
                      type="text"
                      {...register('billingPostalCode', {
                        required: !sameAsShipping ? 'Required.' : false,
                      })}
                      className="field"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 3. Delivery Options */}
          <section className="bg-white border border-beige p-6 sm:p-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-charcoal">
              Delivery
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`p-4 border cursor-pointer transition-all flex items-start justify-between ${
                  shippingMethod === 'standard'
                    ? 'border-charcoal bg-ivory ring-1 ring-charcoal'
                    : 'border-beige'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="deliveryTier"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="mt-1 accent-charcoal"
                  />
                  <div>
                    <p className="text-sm font-semibold text-charcoal">Standard courier</p>
                    <p className="text-xs text-muted mt-0.5">3–5 Business Days</p>
                  </div>
                </div>
                <span className="text-sm font-semibold">
                  {cartSubtotal >= (settings.freeShippingThreshold ?? 2999)
                    ? 'Free'
                    : formatPrice(settings.standardShippingFee ?? 199)}
                </span>
              </label>

              <label
                className={`p-4 border cursor-pointer transition-all flex items-start justify-between ${
                  shippingMethod === 'express'
                    ? 'border-charcoal bg-ivory ring-1 ring-charcoal'
                    : 'border-beige'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="deliveryTier"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="mt-1 accent-charcoal"
                  />
                  <div>
                    <p className="text-sm font-semibold text-charcoal">Express courier</p>
                    <p className="text-xs text-muted mt-0.5">1–2 Business Days</p>
                  </div>
                </div>
                <span className="text-sm font-semibold">
                  {formatPrice(settings.expressShippingFee ?? 499)}
                </span>
              </label>
            </div>
          </section>

          {/* Payment */}
          <section className="bg-white border border-beige p-6 sm:p-8 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-charcoal">
              Payment
            </h2>

            <div className="flex items-start gap-3 text-sm">
              <Check className="w-5 h-5 shrink-0 text-gold-deep" aria-hidden="true" />
              <p>
                <strong className="font-semibold">Pay on delivery.</strong>{' '}
                <span className="text-muted">
                  Pay {formatPrice(cartTotal)} by cash or card when your order arrives. Nothing is
                  charged today.
                </span>
              </p>
            </div>
          </section>
        </div>

        {/* Right: Your order Sidebar */}
        <aside className="lg:col-span-5 bg-white border border-beige p-6 sm:p-8 space-y-6 lg:sticky lg:top-28">
          <h2 className="font-editorial text-2xl font-semibold text-charcoal">
            Your order ({cart.length})
          </h2>

          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.cartKey} className="flex items-center gap-3.5">
                <div className="relative w-16 h-20 overflow-hidden bg-sand shrink-0">
                  <StoreImage
                    src={item.image}
                    alt={item.name}
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-charcoal truncate">{item.name}</p>
                  <p className="text-xs text-muted">
                    Qty {item.quantity} • {item.selectedColor} • {item.selectedSize}
                  </p>
                </div>
                <span className="text-sm font-semibold text-charcoal">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Input inside Checkout */}
          <div className="pt-4 border-t border-sand">
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs">
                <span className="text-emerald-900 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Promo <strong>{appliedCoupon.code}</strong> active
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-emerald-800 font-semibold hover:underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo code"
                  className="flex-1 px-3.5 py-2.5 bg-ivory border border-beige text-xs outline-none focus:border-charcoal"
                />
                <button
                  type="button"
                  onClick={handlePromoApply}
                  className="px-4 py-2.5 bg-sand hover:bg-charcoal hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}
            {promoMsg && !promoMsg.success && (
              <p className="text-xs text-red-600 mt-1">{promoMsg.message}</p>
            )}
          </div>

          <div className="pt-4 border-t border-sand space-y-2 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="text-charcoal font-medium">{formatPrice(cartSubtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span className="text-charcoal font-medium">
                {shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-xl font-semibold text-charcoal pt-3 border-t border-beige">
              <span>Total</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
          </div>

          {(submitError || couponError) && (
            <p role="alert" className="text-sm text-red-700">
              {submitError || couponError}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 px-6 bg-charcoal hover:bg-gold-deep text-white text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md"
          >
            {isSubmitting ? 'Placing your order…' : `Place order, ${formatPrice(cartTotal)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
