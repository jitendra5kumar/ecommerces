'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  PackageSearch,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { FilterSidebar } from '@/components/shop/FilterSidebar';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/ui/LoadingState';
import { formatPrice } from '@/utils/formatters';

const ITEMS_PER_PAGE = 24;

const DEFAULT_FILTERS = {
  maxPrice: Infinity,
  brands: [],
  minRating: 0,
  inStockOnly: false,
  onSaleOnly: false,
};

export function ShopClient({ categorySlug = 'all', page = 1 }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { products, categories, dynamicBrands, dbSyncing } = useStore();

  const priceCeiling = useMemo(() => {
    if (!products.length) return 50000;
    const highest = Math.max(...products.map((p) => Number(p.price) || 0));
    return Math.max(1000, Math.ceil(highest / 500) * 500);
  }, [products]);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const urlQuery = searchParams.get('q') || '';
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const sortBy = searchParams.get('sort') || 'featured';
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  // Sorting and paging live in the URL, so Back, refresh and shared links all work.
  const hrefWith = (changes) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) =>
      value ? params.set(key, value) : params.delete(key)
    );
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };
  const setSortBy = (sort) =>
    router.replace(hrefWith({ sort: sort === 'featured' ? '' : sort, page: '' }), { scroll: false });

  // A narrower result set starts again from its first page.
  const narrowed =
    filters.maxPrice < Infinity ||
    filters.brands.length > 0 ||
    filters.inStockOnly ||
    filters.onSaleOnly ||
    searchQuery !== urlQuery;
  const [narrowedPage, setNarrowedPage] = useState(1);
  useEffect(() => {
    setNarrowedPage(1);
  }, [filters, searchQuery, sortBy]);

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (categorySlug !== 'all' && p.category !== categorySlug) return false;
      if (p.price > filters.maxPrice) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
      if (filters.inStockOnly && p.stock <= 0) return false;
      if (filters.onSaleOnly && (!p.originalPrice || p.originalPrice <= p.price)) return false;

      if (q) {
        const matchesText =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q);
        if (!matchesText) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'popular') {
      sorted.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    }

    return sorted;
  }, [products, categorySlug, filters, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedProducts.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(totalPages, narrowed ? narrowedPage : page);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredAndSortedProducts, currentPage]);

  const activeCategoryObj = categories.find((c) => c.slug === categorySlug);

  const inCategory =
    categorySlug === 'all'
      ? products.length
      : products.filter((p) => p.category === categorySlug).length;

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchQuery('');
    router.replace(pathname, { scroll: false });
  };

  const hasActiveFilters = narrowed || searchQuery.trim() !== '';

  return (
    <div>
      <header className="mt-8 pb-8">
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold">
          {activeCategoryObj ? activeCategoryObj.name : 'The collection'}
        </h1>
        {activeCategoryObj?.description && (
          <p className="text-base text-muted mt-3 max-w-2xl leading-relaxed">
            {activeCategoryObj.description}
          </p>
        )}
        <p aria-live="polite" className="text-sm text-muted mt-3">
          {filteredAndSortedProducts.length === inCategory
            ? `${inCategory} ${inCategory === 1 ? 'piece' : 'pieces'}`
            : `${filteredAndSortedProducts.length} of ${inCategory} pieces`}
        </p>
      </header>

      {/* Top Controls Bar: Search, Mobile Filter Trigger, Sort, Grid/List Toggle */}
      <div className="py-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 border-b border-beige">
        <div className="flex items-center gap-2.5 flex-1 max-w-md">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-beige text-xs font-semibold uppercase tracking-wider text-charcoal cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search this page"
              aria-label="Search shop catalog"
              className="w-full pl-10 pr-8 py-2.5 bg-white border border-beige focus:border-charcoal text-xs sm:text-sm outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-charcoal cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort" className="text-xs text-muted hidden sm:inline">
              Sort by:
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 bg-white border border-beige text-xs sm:text-sm font-medium text-charcoal outline-none focus:border-charcoal cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="popular">Best sellers first</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
            </select>
          </div>

          <div className="inline-flex items-center rounded-full bg-white border border-beige p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-charcoal text-white'
                  : 'text-muted hover:text-charcoal'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-charcoal text-white'
                  : 'text-muted hover:text-charcoal'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 pt-4">
          <span className="text-xs text-muted mr-1">Showing:</span>
          {filters.maxPrice < Infinity && (
            <button
              type="button"
              onClick={() => setFilters((p) => ({ ...p, maxPrice: Infinity }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-charcoal text-white text-xs cursor-pointer"
            >
              Under {formatPrice(filters.maxPrice)} <X className="w-3 h-3" />
            </button>
          )}
          {filters.brands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() =>
                setFilters((p) => ({ ...p, brands: p.brands.filter((b) => b !== brand) }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-charcoal text-white text-xs cursor-pointer"
            >
              {brand} <X className="w-3 h-3" />
            </button>
          ))}
          {filters.inStockOnly && (
            <button
              type="button"
              onClick={() => setFilters((p) => ({ ...p, inStockOnly: false }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-charcoal text-white text-xs cursor-pointer"
            >
              In Stock Only <X className="w-3 h-3" />
            </button>
          )}
          {filters.onSaleOnly && (
            <button
              type="button"
              onClick={() => setFilters((p) => ({ ...p, onSaleOnly: false }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-charcoal text-white text-xs cursor-pointer"
            >
              On Sale <X className="w-3 h-3" />
            </button>
          )}
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-charcoal text-white text-xs cursor-pointer"
            >
              “{searchQuery}” <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-gold-deep hover:underline ml-2 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Main Layout: Sidebar + Product Grid/List */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 bg-white p-6 border border-beige">
            <FilterSidebar
              categories={categories}
              activeSlug={categorySlug}
              brands={dynamicBrands}
              priceCeiling={priceCeiling}
              filters={filters}
              setFilters={setFilters}
              onReset={handleResetFilters}
              totalMatches={filteredAndSortedProducts.length}
            />
          </div>
        </div>

        {/* Product Results */}
        <div className="lg:col-span-9">
          {dbSyncing && products.length === 0 ? (
            <ProductGridSkeleton count={6} />
          ) : products.length === 0 ? (
            <div className="bg-white border border-beige p-12 sm:p-16 text-center max-w-xl mx-auto my-8">
              <div className="w-14 h-14 rounded-full bg-sand flex items-center justify-center mx-auto mb-4">
                <PackageSearch className="w-6 h-6 text-muted" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal">
                New pieces are on their way
              </h2>
              <p className="text-sm text-muted mt-2">
                Please check back soon.
              </p>
            </div>
          ) : filteredAndSortedProducts.length === 0 ? (
            <div className="bg-white border border-beige p-12 sm:p-16 text-center max-w-xl mx-auto my-8">
              <div className="w-14 h-14 rounded-full bg-sand flex items-center justify-center mx-auto mb-4">
                <PackageSearch className="w-6 h-6 text-muted" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-charcoal">
                Nothing matches those filters
              </h2>
              <p className="text-sm text-muted mt-2">
                Try a higher price or fewer filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-6 px-6 py-3 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest hover:bg-charcoal-soft cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 xl:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-6'
                    : 'flex flex-col gap-5'
                }
              >
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} viewMode={viewMode} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav aria-label="Pages" className="mt-14 pt-6 border-t border-beige flex justify-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <Link
                      key={n}
                      href={hrefWith({ page: n > 1 ? String(n) : '' })}
                      aria-current={n === currentPage ? 'page' : undefined}
                      onClick={(e) => {
                        if (!narrowed) return;
                        e.preventDefault(); // filters are not in the URL, so page in place
                        setNarrowedPage(n);
                        window.scrollTo({ top: 0 });
                      }}
                      className={`w-11 h-11 flex items-center justify-center text-sm ${
                        n === currentPage ? 'bg-charcoal text-ivory' : 'hover:bg-sand'
                      }`}
                    >
                      {n}
                    </Link>
                  ))}
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-[85] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 w-80 max-w-[88vw] bg-ivory z-10 p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-editorial text-2xl font-semibold">Filters</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="p-3 rounded-full hover:bg-sand"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <FilterSidebar
                categories={categories}
              activeSlug={categorySlug}
                brands={dynamicBrands}
                priceCeiling={priceCeiling}
                filters={filters}
                setFilters={setFilters}
                onReset={handleResetFilters}
                totalMatches={filteredAndSortedProducts.length}
              />
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-8 w-full py-3.5 bg-charcoal text-white text-xs font-semibold uppercase tracking-widest"
              >
                Show {filteredAndSortedProducts.length} Results
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
