'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { useDebounce } from '@/hooks/useDebounce';
import { formatPrice } from '@/utils/formatters';

const POPULAR_SEARCHES = ['Cashmere', 'Runner', 'Leather Tote', 'Automatic Watch', 'Travertine', 'Parfum'];

export function SearchBar({ inline = false }) {
  const router = useRouter();
  const { products, categories, isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 180);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  const matchedProducts = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [debouncedQuery, products]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    setIsSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/shop');
    }
  };

  if (inline) {
    return (
      <form onSubmit={handleSearchSubmit} className="relative w-full max-w-xs">
        <Search className="w-4 h-4 text-[#66625B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={query}
          onFocus={() => setIsSearchOpen(true)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search pieces, brands..."
          aria-label="Search products"
          className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-[#F3EFEA] border border-transparent focus:border-[#121212]/30 focus:bg-white rounded-full outline-none transition-all placeholder:text-[#8C867C]"
        />
      </form>
    );
  }

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-[95] flex flex-col">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSearchOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 bg-[#FAF8F5] border-b border-[#E6E1D9] shadow-2xl max-h-[88vh] overflow-y-auto"
          >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
              <div className="flex items-center justify-between gap-4 mb-5">
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#66625B] font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#B8502E]" /> Maison Véra Instant Search
                </span>
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(false)}
                  aria-label="Close search"
                  className="p-2 rounded-full hover:bg-[#EFECE6] text-[#121212] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="w-5 h-5 text-[#66625B] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search cashmere coats, sneakers, leather totes, fragrances..."
                  className="w-full pl-12 pr-28 py-4 bg-white border border-[#E6E1D9] focus:border-[#121212] rounded-2xl text-base text-[#121212] outline-none shadow-xs"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-24 top-1/2 -translate-y-1/2 text-xs text-[#66625B] hover:text-[#121212] cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-[#121212] text-white text-xs font-medium uppercase tracking-wider px-4 py-2.5 rounded-xl hover:bg-[#2A2A2A] cursor-pointer"
                >
                  Search
                </button>
              </form>

              {/* Popular Queries */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <span className="text-xs text-[#66625B] mr-1">Trending:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="text-xs px-3 py-1 rounded-full bg-[#F3EFEA] hover:bg-[#121212] hover:text-white text-[#121212] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Predictive Results */}
              <div className="mt-7 grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-1 border-b lg:border-b-0 lg:border-r border-[#E6E1D9] pb-5 lg:pb-0 lg:pr-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#66625B] font-semibold mb-3">
                    Departments
                  </p>
                  <ul className="space-y-2">
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={`/shop?category=${cat.slug}`}
                          onClick={() => setIsSearchOpen(false)}
                          className="text-sm text-[#121212] hover:text-[#B8502E] flex items-center justify-between py-1 transition-colors"
                        >
                          <span>{cat.name}</span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-3">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#66625B] font-semibold">
                      {debouncedQuery.trim()
                        ? `Matching Pieces (${matchedProducts.length})`
                        : 'Curated Highlights'}
                    </p>
                    <Link
                      href={
                        debouncedQuery.trim()
                          ? `/shop?q=${encodeURIComponent(debouncedQuery.trim())}`
                          : '/shop'
                      }
                      onClick={() => setIsSearchOpen(false)}
                      className="text-xs font-semibold text-[#B8502E] hover:underline flex items-center gap-1"
                    >
                      View all in Shop <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  {matchedProducts.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-[#E6E1D9] p-8 text-center">
                      <p className="text-sm text-[#121212] font-medium">
                        No exact matches for “{debouncedQuery}”
                      </p>
                      <p className="text-xs text-[#66625B] mt-1">
                        Try searching for cashmere, footwear, leather bags, watches, or fragrance.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {matchedProducts.map((item) => (
                        <Link
                          key={item.id}
                          href={`/product/${item.slug}`}
                          onClick={() => setIsSearchOpen(false)}
                          className="group flex items-center gap-3.5 bg-white p-3 rounded-2xl border border-[#E6E1D9] hover:border-[#121212]/40 transition-all"
                        >
                          <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-[#F3EFEA] shrink-0">
                            <Image
                              src={item.images?.[0]}
                              alt={item.name}
                              fill
                              sizes="64px"
                              className="object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-wider text-[#66625B]">
                              {item.brand}
                            </p>
                            <p className="text-sm font-medium text-[#121212] truncate group-hover:text-[#B8502E]">
                              {item.name}
                            </p>
                            <p className="text-xs font-semibold text-[#121212] mt-1">
                              {formatPrice(item.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
