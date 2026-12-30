'use client';

import React, { useState, useEffect } from 'react';
import { StoreImage } from '@/components/ui/StoreImage';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, Heart, ArrowRight, Minus, Plus, Check } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice, hasRating } from '@/utils/formatters';
import { Rating } from '@/components/ui/Rating';

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      const { sizes = [] } = quickViewProduct;
      setSelectedSize(sizes.length > 1 ? '' : sizes[0] || 'One Size');
      setSelectedColor(quickViewProduct.colors?.[0]?.name || 'Standard');
      setQuantity(1);
    }
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return undefined;
    const onKey = (e) => e.key === 'Escape' && setQuickViewProduct(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct) return null;

  const wishlisted = isInWishlist(quickViewProduct.id);
  const isOutOfStock = quickViewProduct.stock <= 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setQuickViewProduct(null)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={quickViewProduct.name}
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          className="relative z-10 bg-ivory max-w-3xl w-full overflow-hidden shadow-2xl border border-beige grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            aria-label="Close quick view"
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 text-charcoal hover:bg-charcoal hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative aspect-square md:aspect-auto md:min-h-[440px] bg-sand">
            <StoreImage
              src={quickViewProduct.images?.[0]}
              alt={quickViewProduct.name}
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover"
            />
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted font-medium">
                {quickViewProduct.brand}
              </p>
              <h2 className="text-2xl font-editorial font-semibold text-charcoal mt-1">
                {quickViewProduct.name}
              </h2>

              {hasRating(quickViewProduct) && (
                <div className="mt-2">
                  <Rating
                    value={quickViewProduct.rating}
                    count={quickViewProduct.reviewsCount}
                    showValue
                  />
                </div>
              )}

              <div className="flex items-baseline gap-2.5 mt-4">
                <span className="text-2xl font-semibold text-charcoal">
                  {formatPrice(quickViewProduct.price)}
                </span>
                {quickViewProduct.originalPrice > quickViewProduct.price && (
                  <span className="text-sm text-muted line-through">
                    {formatPrice(quickViewProduct.originalPrice)}
                  </span>
                )}
              </div>

              {/* Colors */}
              {quickViewProduct.colors?.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs uppercase tracking-wider text-muted mb-2">
                    Color: <span className="text-charcoal font-semibold">{selectedColor}</span>
                  </p>
                  <div className="flex items-center gap-2.5">
                    {quickViewProduct.colors.map((c) => (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center border cursor-pointer transition-transform ${
                          selectedColor === c.name
                            ? 'ring-2 ring-charcoal ring-offset-2 scale-105'
                            : 'border-black/20'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      >
                        {selectedColor === c.name && (
                          <Check className="w-3.5 h-3.5 text-white mix-blend-difference" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes */}
              {quickViewProduct.sizes?.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs uppercase tracking-wider text-muted mb-2">
                    Size: <span className="text-charcoal font-semibold">{selectedSize}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-11 min-h-11 px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                          selectedSize === sz
                            ? 'bg-charcoal text-white border-charcoal'
                            : 'bg-white text-charcoal border-beige hover:border-charcoal'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4 border-t border-beige">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-beige bg-white px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-1.5 text-charcoal hover:text-gold-deep cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(quickViewProduct.stock || 10, q + 1))
                    }
                    className="p-1.5 text-charcoal hover:text-gold-deep cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock || !selectedSize}
                  onClick={() => {
                    addToCart(quickViewProduct, quantity, selectedSize, selectedColor);
                    setQuickViewProduct(null);
                  }}
                  className="flex-1 py-3 px-5 bg-charcoal text-white hover:bg-charcoal-soft disabled:opacity-40 text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {isOutOfStock ? 'Sold out' : selectedSize ? 'Add to bag' : 'Choose a size'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct.id)}
                  aria-label="Toggle wishlist"
                  className={`p-3 rounded-full border cursor-pointer transition-colors ${
                    wishlisted
                      ? 'bg-gold-deep border-gold-deep text-white'
                      : 'bg-white border-beige text-charcoal hover:border-charcoal'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <Link
                href={`/product/${quickViewProduct.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-gold-deep transition-colors"
              >
                Full details <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
