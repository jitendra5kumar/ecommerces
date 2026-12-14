'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Tag,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Heart,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';
import { ProductCard } from '@/components/product/ProductCard';

export default function CartPage() {
  const {
    products,
    cart,
    cartCount,
    cartSubtotal,
    shippingCost,
    discountAmount,
    cartTotal,
    shippingMethod,
    setShippingMethod,
    appliedCoupon,
    coupons,
    applyCoupon,
    removeCoupon,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    toggleWishlist,
    settings,
  } = useStore();

  const [couponCode, setCouponCode] = useState('');
  const [couponFeedback, setCouponFeedback] = useState(null);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponCode);
    setCouponFeedback(res);
    if (res.success) setCouponCode('');
  };

  const quickApply = (code) => {
    const res = applyCoupon(code);
    setCouponFeedback(res);
  };

  const recommended = products
    .filter((p) => !cart.some((c) => c.id === p.id) && p.stock > 0)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E1D9]">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#B8502E] font-semibold">
            Maison Véra Bag
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
            Shopping Bag ({cartCount})
          </h1>
        </div>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-[#66625B] hover:text-red-600 underline cursor-pointer self-start sm:self-auto"
          >
            Empty Entire Bag
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E6E1D9] p-12 sm:p-20 text-center my-10 max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#F3EFEA] flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-7 h-7 text-[#66625B]" />
          </div>
          <h2 className="font-editorial text-3xl font-semibold text-[#121212]">
            Your Shopping Bag is Empty
          </h2>
          <p className="text-sm text-[#66625B] mt-2 max-w-md mx-auto">
            Discover our newest cashmere coats, Italian Nappa footwear, Swiss automatic watches,
            and travertine lighting.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#2A2A2A]"
            >
              Explore Collection <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/wishlist"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#E6E1D9] bg-[#FAF8F5] text-[#121212] text-xs font-semibold uppercase tracking-widest hover:border-[#121212]"
            >
              View Saved Wishlist
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Cart Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map((item) => (
              <article
                key={item.cartKey}
                className="bg-white rounded-3xl border border-[#E6E1D9] p-4 sm:p-6 flex flex-col sm:flex-row gap-5"
              >
                <Link
                  href={`/product/${item.slug}`}
                  className="relative w-full sm:w-32 aspect-4/5 rounded-2xl overflow-hidden bg-[#F3EFEA] shrink-0"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 128px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#66625B] font-medium">
                        {item.brand}
                      </p>
                      <Link
                        href={`/product/${item.slug}`}
                        className="font-editorial text-xl sm:text-2xl font-semibold text-[#121212] hover:text-[#B8502E] transition-colors"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#66625B] mt-1">
                        Color: <strong className="text-[#121212]">{item.selectedColor}</strong> •
                        Size: <strong className="text-[#121212]">{item.selectedSize}</strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-base sm:text-lg font-semibold text-[#121212]">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-[#66625B]">
                          {formatPrice(item.price)} each
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F3EFEA]">
                    <div className="inline-flex items-center bg-[#FAF8F5] border border-[#E6E1D9] rounded-full px-2.5 py-1">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartKey, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#121212] hover:text-[#B8502E] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#121212] hover:text-[#B8502E] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          toggleWishlist(item.id);
                          removeFromCart(item.cartKey);
                        }}
                        className="inline-flex items-center gap-1.5 text-[#66625B] hover:text-[#121212] font-medium cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5" /> Move to Wishlist
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cartKey)}
                        className="inline-flex items-center gap-1.5 text-red-600 hover:underline font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}

            <div className="pt-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#121212] hover:text-[#B8502E]"
              >
                <ArrowLeft className="w-4 h-4" /> Continue Shopping
              </Link>
            </div>
          </div>

          {/* Right: Order Summary & Promo Code */}
          <aside className="lg:col-span-4 bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 space-y-6 sticky top-28">
            <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
              Order Summary
            </h2>

            {/* Delivery Option Selector */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66625B]">
                Shipping Tier
              </p>
              <label
                className={`flex items-center justify-between p-3 rounded-2xl border text-xs cursor-pointer transition-colors ${
                  shippingMethod === 'standard'
                    ? 'border-[#121212] bg-[#FAF8F5]'
                    : 'border-[#E6E1D9]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="cartShipping"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="accent-[#121212]"
                  />
                  <div>
                    <p className="font-semibold text-[#121212]">Standard Courier (3–5 Days)</p>
                    <p className="text-[#66625B]">
                      Free over {formatPrice(settings?.freeShippingThreshold || 2999)}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-[#121212]">
                  {cartSubtotal >= (settings?.freeShippingThreshold || 2999)
                    ? 'Free'
                    : formatPrice(settings?.standardShippingFee || 199)}
                </span>
              </label>

              <label
                className={`flex items-center justify-between p-3 rounded-2xl border text-xs cursor-pointer transition-colors ${
                  shippingMethod === 'express'
                    ? 'border-[#121212] bg-[#FAF8F5]'
                    : 'border-[#E6E1D9]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="cartShipping"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="accent-[#121212]"
                  />
                  <div>
                    <p className="font-semibold text-[#121212]">DHL Express Priority (1–2 Days)</p>
                    <p className="text-[#66625B]">Insured priority air dispatch</p>
                  </div>
                </div>
                <span className="font-semibold text-[#121212]">
                  {formatPrice(settings?.expressShippingFee || 499)}
                </span>
              </label>
            </div>

            {/* Promo Code Form */}
            <div className="pt-4 border-t border-[#F3EFEA] space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66625B]">
                Promotional Code
              </p>

              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-2xl text-xs">
                  <div className="flex items-center gap-2 text-emerald-900">
                    <Tag className="w-4 h-4" />
                    <div>
                      <p className="font-bold">{appliedCoupon.code}</p>
                      <p className="text-[11px]">{appliedCoupon.description}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-emerald-800 font-semibold hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter promo code"
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-xs outline-none focus:border-[#121212]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-[#121212] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#2A2A2A] cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                  {coupons.filter((c) => c.active).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {coupons
                        .filter((c) => c.active)
                        .slice(0, 4)
                        .map((cpn) => (
                          <button
                            key={cpn.id}
                            type="button"
                            onClick={() => quickApply(cpn.code)}
                            className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F3EFEA] hover:bg-[#121212] hover:text-white text-[#121212] transition-colors cursor-pointer"
                          >
                            + {cpn.code}
                          </button>
                        ))}
                    </div>
                  )}
                </>
              )}

              {couponFeedback && !couponFeedback.success && (
                <p className="text-xs text-red-600">{couponFeedback.message}</p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="pt-4 border-t border-[#F3EFEA] space-y-2.5 text-sm">
              <div className="flex justify-between text-[#66625B]">
                <span>Subtotal</span>
                <span className="text-[#121212] font-medium">{formatPrice(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="font-medium">-{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#66625B]">
                <span>Shipping</span>
                <span className="text-[#121212] font-medium">
                  {shippingCost === 0 ? 'Complimentary' : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-lg font-semibold text-[#121212] pt-3 border-t border-[#E6E1D9]">
                <span>Estimated Total</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="w-full py-4 px-6 rounded-full bg-[#121212] hover:bg-[#B8502E] text-white text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center justify-center gap-4 text-[11px] text-[#66625B] pt-1">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Secure Checkout
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#121212]" /> 30-Day Free Returns
              </span>
            </div>
          </aside>
        </div>
      )}

      {/* Recommended Additions */}
      {recommended.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E6E1D9]">
          <h2 className="font-editorial text-3xl font-semibold text-[#121212] mb-8">
            Curated Additions for Your Wardrobe
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommended.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
