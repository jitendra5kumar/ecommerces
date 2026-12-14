'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import {
  CheckCircle2,
  Lock,
  CreditCard,
  Truck,
  Tag,
  MapPin,
  ArrowRight,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';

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
  } = useStore();

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [promoCode, setPromoCode] = useState('');
  const [promoMsg, setPromoMsg] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);

  const {
    register,
    handleSubmit,
    setValue,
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
      cardName: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvc: '',
    },
  });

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
    const paymentLabels = {
      card: `Credit Card (•••• ${values.cardNumber ? values.cardNumber.slice(-4) : '4242'})`,
      apple: 'Apple Pay Express',
      paypal: 'PayPal Verified',
      cod: 'Concierge Cash / Card on Delivery',
    };

    try {
      const created = await placeOrder({
        ...values,
        sameAsShipping,
        paymentMethod,
        paymentLabel: paymentLabels[paymentMethod],
      });
      setCompletedOrder(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // Error toast displayed by StoreContext if DB offline
    }
  };

  // Order Confirmation View
  if (completedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-22">
        <div className="bg-white rounded-3xl border border-[#E6E1D9] p-8 sm:p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <span className="text-xs uppercase tracking-[0.22em] text-[#B8502E] font-semibold">
            Acquisition Confirmed
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
            Thank You, {completedOrder.customerName.split(' ')[0]}
          </h1>
          <p className="text-sm text-[#66625B] mt-2 max-w-md mx-auto">
            Order <strong className="text-[#121212]">{completedOrder.id}</strong> has been
            received by our fulfillment atelier. A confirmation receipt was sent to{' '}
            <strong className="text-[#121212]">{completedOrder.customerEmail}</strong>.
          </p>

          <div className="mt-8 bg-[#FAF8F5] rounded-2xl border border-[#E6E1D9] p-6 text-left space-y-4">
            <div className="flex flex-wrap justify-between gap-4 text-xs pb-4 border-b border-[#E6E1D9]">
              <div>
                <p className="text-[#66625B] uppercase tracking-wider">Order Reference</p>
                <p className="font-bold text-sm text-[#121212] mt-0.5">{completedOrder.id}</p>
              </div>
              <div>
                <p className="text-[#66625B] uppercase tracking-wider">Payment</p>
                <p className="font-semibold text-sm text-[#121212] mt-0.5">
                  {completedOrder.paymentMethod}
                </p>
              </div>
              <div>
                <p className="text-[#66625B] uppercase tracking-wider">Total Charged</p>
                <p className="font-bold text-sm text-[#121212] mt-0.5">
                  {formatPrice(completedOrder.total)}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-[#66625B] uppercase tracking-wider">
                Delivery Destination
              </p>
              <p className="text-sm text-[#121212] mt-0.5">{completedOrder.shippingAddress}</p>
            </div>

            <div className="space-y-2.5 pt-2">
              {completedOrder.items.map((it, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <span className="text-[#121212]">
                    {it.quantity}× {it.name} ({it.selectedSize}, {it.selectedColor})
                  </span>
                  <span className="font-semibold">{formatPrice(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/account"
              className="px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#2A2A2A]"
            >
              Track in My Orders
            </Link>
            <Link
              href="/shop"
              className="px-7 py-3.5 rounded-full border border-[#E6E1D9] bg-[#FAF8F5] text-[#121212] text-xs font-semibold uppercase tracking-widest hover:border-[#121212]"
            >
              Continue Exploring
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-14 h-14 rounded-full bg-[#F3EFEA] flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="w-6 h-6 text-[#66625B]" />
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold">
          Your Bag is Empty
        </h1>
        <p className="text-sm text-[#66625B] mt-2">
          Add pieces to your shopping bag before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest"
        >
          Return to Shop <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex items-center justify-between pb-8 border-b border-[#E6E1D9]">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#B8502E] font-semibold">
            Encrypted Checkout
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
            Complete Your Order
          </h1>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full">
          <Lock className="w-3.5 h-3.5" /> 256-Bit TLS Protected
        </span>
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
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#66625B] mb-3 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#B8502E]" /> Quick-Fill Saved Destination
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectSavedAddress(addr)}
                    className="text-left p-3.5 rounded-2xl border border-[#E6E1D9] hover:border-[#121212] bg-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#121212]">{addr.label}</p>
                    <p className="text-xs text-[#66625B] truncate mt-0.5">{addr.street}</p>
                    <p className="text-[11px] text-[#66625B]">
                      {addr.city}, {addr.state} {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 1. Customer Information */}
          <section className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
              1. Client Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                  First Name *
                </label>
                <input
                  type="text"
                  {...register('firstName', { required: 'First name is required.' })}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                />
                {errors.firstName && (
                  <p className="text-xs text-red-600 mt-1">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                  Last Name *
                </label>
                <input
                  type="text"
                  {...register('lastName', { required: 'Last name is required.' })}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                />
                {errors.lastName && (
                  <p className="text-xs text-red-600 mt-1">{errors.lastName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email is required.',
                    pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email.' },
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  {...register('phone', { required: 'Phone number is required for courier updates.' })}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                />
                {errors.phone && (
                  <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>
          </section>

          {/* 2. Shipping & Billing Address */}
          <section className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
              2. Shipping & Billing Destination
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                  Street Address & Suite *
                </label>
                <input
                  type="text"
                  placeholder="742 Mercer Street, Apt 4B"
                  {...register('address', { required: 'Street address is required.' })}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                />
                {errors.address && (
                  <p className="text-xs text-red-600 mt-1">{errors.address.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    City *
                  </label>
                  <input
                    type="text"
                    {...register('city', { required: 'City is required.' })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.city && (
                    <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    State / Region *
                  </label>
                  <input
                    type="text"
                    {...register('state', { required: 'State/Region is required.' })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.state && (
                    <p className="text-xs text-red-600 mt-1">{errors.state.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Postal Code *
                  </label>
                  <input
                    type="text"
                    {...register('postalCode', { required: 'Postal code is required.' })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.postalCode && (
                    <p className="text-xs text-red-600 mt-1">{errors.postalCode.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                  Country
                </label>
                <select
                  {...register('country')}
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                >
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="France">France</option>
                  <option value="Canada">Canada</option>
                  <option value="Japan">Japan</option>
                  <option value="Germany">Germany</option>
                  <option value="India">India</option>
                  <option value="Australia">Australia</option>
                </select>
              </div>
            </div>

            {/* Billing Address Toggle */}
            <div className="pt-3 border-t border-[#F3EFEA]">
              <label className="inline-flex items-center gap-2.5 text-sm text-[#121212] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsShipping}
                  onChange={(e) => setSameAsShipping(e.target.checked)}
                  className="w-4 h-4 accent-[#121212]"
                />
                <span>Billing address is identical to shipping destination</span>
              </label>

              {!sameAsShipping && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                      Billing Street Address *
                    </label>
                    <input
                      type="text"
                      {...register('billingAddress', {
                        required: !sameAsShipping ? 'Billing street is required.' : false,
                      })}
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                    />
                    {errors.billingAddress && (
                      <p className="text-xs text-red-600 mt-1">{errors.billingAddress.message}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                      Billing City *
                    </label>
                    <input
                      type="text"
                      {...register('billingCity', {
                        required: !sameAsShipping ? 'Billing city is required.' : false,
                      })}
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      {...register('billingPostalCode', {
                        required: !sameAsShipping ? 'Required.' : false,
                      })}
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 3. Delivery Options */}
          <section className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
              3. Delivery Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between ${
                  shippingMethod === 'standard'
                    ? 'border-[#121212] bg-[#FAF8F5] ring-1 ring-[#121212]'
                    : 'border-[#E6E1D9]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="deliveryTier"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="mt-1 accent-[#121212]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#121212]">Standard Courier</p>
                    <p className="text-xs text-[#66625B] mt-0.5">3–5 Business Days</p>
                  </div>
                </div>
                <span className="text-sm font-semibold">
                  {cartSubtotal >= (settings?.freeShippingThreshold || 2999)
                    ? 'Free'
                    : formatPrice(settings?.standardShippingFee || 199)}
                </span>
              </label>

              <label
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between ${
                  shippingMethod === 'express'
                    ? 'border-[#121212] bg-[#FAF8F5] ring-1 ring-[#121212]'
                    : 'border-[#E6E1D9]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="deliveryTier"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="mt-1 accent-[#121212]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#121212]">DHL Express Air</p>
                    <p className="text-xs text-[#66625B] mt-0.5">1–2 Business Days</p>
                  </div>
                </div>
                <span className="text-sm font-semibold">
                  {formatPrice(settings?.expressShippingFee || 499)}
                </span>
              </label>
            </div>
          </section>

          {/* 4. Payment Method */}
          <section className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
              4. Payment Method
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: 'card', label: 'Credit Card', icon: CreditCard },
                { id: 'apple', label: 'Apple Pay', icon: Wallet },
                { id: 'paypal', label: 'PayPal', icon: Wallet },
                { id: 'cod', label: 'Pay on Delivery', icon: Truck },
              ].map((pm) => {
                const Icon = pm.icon;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`p-3.5 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-2 transition-all cursor-pointer ${
                      paymentMethod === pm.id
                        ? 'bg-[#121212] text-white border-[#121212]'
                        : 'bg-[#FAF8F5] text-[#121212] border-[#E6E1D9] hover:border-[#121212]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{pm.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'card' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Name on Card *
                  </label>
                  <input
                    type="text"
                    placeholder="ELENA ROSTOVA"
                    {...register('cardName', {
                      required: paymentMethod === 'card' ? 'Cardholder name is required.' : false,
                    })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.cardName && (
                    <p className="text-xs text-red-600 mt-1">{errors.cardName.message}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Card Number *
                  </label>
                  <input
                    type="text"
                    placeholder="4242 •••• •••• 4242"
                    {...register('cardNumber', {
                      required: paymentMethod === 'card' ? 'Card number is required.' : false,
                      minLength: { value: 12, message: 'Enter a valid card number.' },
                    })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.cardNumber && (
                    <p className="text-xs text-red-600 mt-1">{errors.cardNumber.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Expiration (MM/YY) *
                  </label>
                  <input
                    type="text"
                    placeholder="09/29"
                    {...register('cardExpiry', {
                      required: paymentMethod === 'card' ? 'Expiration required.' : false,
                    })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.cardExpiry && (
                    <p className="text-xs text-red-600 mt-1">{errors.cardExpiry.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                    Security Code (CVC) *
                  </label>
                  <input
                    type="text"
                    placeholder="842"
                    {...register('cardCvc', {
                      required: paymentMethod === 'card' ? 'CVC required.' : false,
                    })}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                  />
                  {errors.cardCvc && (
                    <p className="text-xs text-red-600 mt-1">{errors.cardCvc.message}</p>
                  )}
                </div>
              </div>
            )}

            {paymentMethod !== 'card' && (
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E6E1D9] text-xs text-[#66625B]">
                You selected <strong className="text-[#121212] uppercase">{paymentMethod}</strong>.
                Click “Place Order” to authorize and finalize your acquisition immediately.
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary Sidebar */}
        <aside className="lg:col-span-5 bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 space-y-6 sticky top-28">
          <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
            Order Summary ({cart.length})
          </h2>

          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={item.cartKey} className="flex items-center gap-3.5">
                <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-[#F3EFEA] shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#121212] truncate">{item.name}</p>
                  <p className="text-xs text-[#66625B]">
                    Qty {item.quantity} • {item.selectedColor} • {item.selectedSize}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#121212]">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Input inside Checkout */}
          <div className="pt-4 border-t border-[#F3EFEA]">
            {appliedCoupon ? (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 rounded-xl text-xs">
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
                  placeholder="Promo code (e.g. VERA20)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-xs outline-none focus:border-[#121212]"
                />
                <button
                  type="button"
                  onClick={handlePromoApply}
                  className="px-4 py-2.5 rounded-xl bg-[#F3EFEA] hover:bg-[#121212] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}
            {promoMsg && !promoMsg.success && (
              <p className="text-xs text-red-600 mt-1">{promoMsg.message}</p>
            )}
          </div>

          <div className="pt-4 border-t border-[#F3EFEA] space-y-2 text-sm">
            <div className="flex justify-between text-[#66625B]">
              <span>Subtotal</span>
              <span className="text-[#121212] font-medium">{formatPrice(cartSubtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Promo Savings</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#66625B]">
              <span>Shipping</span>
              <span className="text-[#121212] font-medium">
                {shippingCost === 0 ? 'Complimentary' : formatPrice(shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-xl font-semibold text-[#121212] pt-3 border-t border-[#E6E1D9]">
              <span>Total</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 px-6 rounded-full bg-[#121212] hover:bg-[#B8502E] text-white text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-md"
          >
            <Lock className="w-4 h-4" />
            {isSubmitting ? 'Authorizing...' : `Place Order • ${formatPrice(cartTotal)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
