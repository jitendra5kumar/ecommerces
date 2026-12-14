'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  Tag,
  ArrowRight,
  Truck,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice } from '@/utils/formatters';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    shippingCost,
    discountAmount,
    cartTotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    removeFromCart,
    updateCartQuantity,
    isCartOpen,
    setIsCartOpen,
    settings,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState(null);

  const threshold = settings?.freeShippingThreshold || 2999;
  const remainingForFreeShip = Math.max(0, threshold - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / threshold) * 100));

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const res = applyCoupon(promoInput);
    setPromoFeedback(res);
    if (res.success) setPromoInput('');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[85]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.28 }}
            aria-label="Shopping bag drawer"
            className="fixed inset-y-0 right-0 w-full max-w-md bg-[#FAF8F5] shadow-2xl z-10 flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E6E1D9] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#121212]" />
                <h2 className="font-editorial text-2xl font-semibold text-[#121212]">
                  Your Shopping Bag
                </h2>
                <span className="text-xs bg-[#121212] text-white px-2 py-0.5 rounded-full font-semibold">
                  {cartCount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close shopping bag"
                className="p-2 rounded-full hover:bg-[#EFECE6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {cart.length > 0 && (
              <div className="px-6 py-3.5 bg-[#F3EFEA] border-b border-[#E6E1D9]">
                <div className="flex items-center gap-2 text-xs text-[#121212]">
                  <Truck className="w-4 h-4 text-[#B8502E] shrink-0" />
                  {remainingForFreeShip === 0 ? (
                    <span className="font-medium">
                      You’ve unlocked <strong>Complimentary Global Shipping</strong>!
                    </span>
                  ) : (
                    <span>
                      Add <strong>{formatPrice(remainingForFreeShip)}</strong> more for{' '}
                      <strong>Free Shipping</strong>
                    </span>
                  )}
                </div>
                <div className="w-full h-1.5 bg-[#E2DDD4] rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-[#121212] transition-all duration-500 rounded-full"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-14">
                  <div className="w-16 h-16 rounded-full bg-[#F3EFEA] flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-[#66625B]" />
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-[#121212]">
                    Your bag is currently empty
                  </h3>
                  <p className="text-sm text-[#66625B] max-w-xs mt-1.5">
                    Explore our latest cashmere outerwear, architectural lighting, and footwear.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest px-6 py-3.5 rounded-full hover:bg-[#2A2A2A] transition-colors"
                  >
                    Explore Collection <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartKey}
                    className="flex gap-4 bg-white p-3.5 rounded-2xl border border-[#E6E1D9]"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="relative w-20 h-24 rounded-xl overflow-hidden bg-[#F3EFEA] shrink-0"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product/${item.slug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="text-sm font-semibold text-[#121212] hover:text-[#B8502E] line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartKey)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#8C867C] hover:text-red-600 cursor-pointer p-0.5"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-[#66625B] mt-0.5">
                          {item.selectedColor} • {item.selectedSize}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#E6E1D9] rounded-full px-1.5 py-0.5 bg-[#FAF8F5]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartKey, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-1 text-[#121212] hover:text-[#B8502E] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartKey, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-1 text-[#121212] hover:text-[#B8502E] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#121212]">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Summary */}
            {cart.length > 0 && (
              <div className="border-t border-[#E6E1D9] bg-white px-6 py-5 space-y-4">
                {/* Coupon Box */}
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs">
                    <div className="flex items-center gap-2 text-emerald-900">
                      <Tag className="w-3.5 h-3.5" />
                      <span>
                        Code <strong>{appliedCoupon.code}</strong> applied
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-emerald-800 hover:underline font-medium cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Promo code (try VERA20)"
                      className="flex-1 px-3.5 py-2 text-xs bg-[#FAF8F5] border border-[#E6E1D9] rounded-xl outline-none focus:border-[#121212]"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#F3EFEA] hover:bg-[#121212] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {promoFeedback && !promoFeedback.success && (
                  <p className="text-[11px] text-red-600">{promoFeedback.message}</p>
                )}

                <div className="space-y-1.5 text-xs text-[#66625B]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-[#121212] font-medium">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promo Discount</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated Shipping</span>
                    <span className="text-[#121212] font-medium">
                      {shippingCost === 0 ? 'Complimentary' : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-[#121212] pt-2 border-t border-[#F3EFEA]">
                    <span>Total</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="py-3 px-4 rounded-full border border-[#121212] text-[#121212] hover:bg-[#F3EFEA] text-xs font-semibold uppercase tracking-wider text-center transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="py-3 px-4 rounded-full bg-[#121212] text-white hover:bg-[#B8502E] text-xs font-semibold uppercase tracking-wider text-center transition-colors flex items-center justify-center gap-1.5"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
