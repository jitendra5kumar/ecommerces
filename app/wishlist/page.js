'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, ArrowRight, ShoppingBag } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from '@/components/product/ProductCard';

export default function WishlistPage() {
  const { products, wishlist, addToCart } = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  const handleAddAllToBag = () => {
    savedProducts.forEach((p) => {
      if (p.stock > 0) addToCart(p, 1, null, null, false);
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E1D9]">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#B8502E] font-semibold">
            Personal Curation
          </span>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212] mt-1">
            Saved Wishlist ({savedProducts.length})
          </h1>
        </div>
        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={handleAddAllToBag}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#B8502E] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <ShoppingBag className="w-4 h-4" /> Add All Available to Bag
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E6E1D9] p-14 text-center max-w-xl mx-auto my-12">
          <div className="w-14 h-14 rounded-full bg-[#F3EFEA] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-6 h-6 text-[#B8502E]" />
          </div>
          <h2 className="font-editorial text-3xl font-semibold">No Saved Pieces Yet</h2>
          <p className="text-sm text-[#66625B] mt-2">
            Tap the heart icon on any piece across our catalog to curate your private shortlist.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest"
          >
            Explore Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
