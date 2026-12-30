'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { StoreImage } from '@/components/ui/StoreImage';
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

  useEffect(() => {
    if (!isCartOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setIsCartOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isCartOpen, setIsCartOpen]);

  const threshold = settings.freeShippingThreshold ?? 2999;
  const remainingForFreeShip = Math.max(0, threshold - cartSubtotal);
  const progressPct = Math.min(100, threshold > 0 ? Math.round((cartSubtotal / threshold) * 100) : 100);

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
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            className="fixed inset-y-0 right-0 w-full max-w-md bg-ivory shadow-2xl z-10 flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-beige flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-charcoal" />
                <h2 className="font-editorial text-2xl font-semibold text-charcoal">
                  Your bag
                </h2>
                <span className="text-xs bg-charcoal text-white px-2 py-0.5 font-semibold">
                  {cartCount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                aria-label="Close shopping bag"
                className="p-2 rounded-full hover:bg-sand cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            {cart.length > 0 && (
              <div className="px-6 py-3.5 bg-sand border-b border-beige">
                <div className="flex items-center gap-2 text-xs text-charcoal">
                  <Truck className="w-4 h-4 text-gold-deep shrink-0" />
                  {remainingForFreeShip === 0 ? (
                    <span className="font-medium">
                      Your order has <strong>free delivery</strong>.
                    </span>
                  ) : (
                    <span>
                      Add <strong>{formatPrice(remainingForFreeShip)}</strong> more for{' '}
                      <strong>free delivery</strong>
                    </span>
                  )}
                </div>
                <div className="w-full h-px bg-beige overflow-hidden mt-2">
                  <div
                    className="h-full bg-charcoal transition-all duration-500 rounded-full"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-14">
                  <div className="w-16 h-16 rounded-full bg-sand flex items-center justify-center mb-4">
                    <ShoppingBag className="w-7 h-7 text-muted" />
                  </div>
                  <h3 className="font-editorial text-2xl font-semibold text-charcoal">
                    Your bag is empty
                  </h3>
                  <p className="text-sm text-muted max-w-xs mt-1.5">
                    When you find something you like, it will wait for you here.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-6 inline-flex items-center gap-2 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest px-6 py-3.5 hover:bg-charcoal-soft transition-colors"
                  >
                    See the collection <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.cartKey}
                    className="flex gap-4 bg-white p-3.5 border border-beige"
                  >
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={() => setIsCartOpen(false)}
                      className="relative w-20 h-24 overflow-hidden bg-sand shrink-0"
                    >
                      <StoreImage
                        src={item.image}
                        alt={item.name}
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
                            className="text-sm font-semibold text-charcoal hover:text-gold-deep line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartKey)}
                            aria-label={`Remove ${item.name}`}
                            className="text-muted hover:text-red-600 cursor-pointer p-2 -m-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-muted mt-0.5">
                          {item.selectedColor} • {item.selectedSize}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-beige px-1.5 py-0.5 bg-ivory">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.cartKey, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="w-9 h-9 flex items-center justify-center text-charcoal hover:text-gold-deep cursor-pointer"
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
                            className="w-9 h-9 flex items-center justify-center text-charcoal hover:text-gold-deep cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-charcoal">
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
              <div className="border-t border-beige bg-white px-6 py-5 space-y-4">
                {/* Coupon Box */}
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs">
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
                      aria-label="Promo code"
                      placeholder="Promo code"
                      className="flex-1 px-3.5 py-2 text-xs bg-ivory border border-beige outline-none focus:border-charcoal"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-sand hover:bg-charcoal hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {promoFeedback && !promoFeedback.success && (
                  <p className="text-[11px] text-red-600">{promoFeedback.message}</p>
                )}

                <div className="space-y-1.5 text-xs text-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-charcoal font-medium">
                      {formatPrice(cartSubtotal)}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span>-{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span className="text-charcoal font-medium">
                      {shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-charcoal pt-2 border-t border-sand">
                    <span>Total</span>
                    <span>{formatPrice(cartTotal)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={() => setIsCartOpen(false)}
                    className="py-3 px-4 border border-charcoal text-charcoal hover:bg-sand text-xs font-semibold uppercase tracking-wider text-center transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="py-3 px-4 bg-charcoal text-white hover:bg-gold-deep text-xs font-semibold uppercase tracking-wider text-center transition-colors flex items-center justify-center gap-1.5"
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
