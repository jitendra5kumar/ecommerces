'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { FilterSidebar } from '@/components/shop/FilterSidebar';
import { ProductCard } from '@/components/product/ProductCard';
import { ProductGridSkeleton } from '@/components/ui/LoadingState';
import { formatPrice } from '@/utils/formatters';

const ITEMS_PER_PAGE = 8;

const DEFAULT_FILTERS = {
  category: 'all',
  maxPrice: 40000,
  brands: [],
  minRating: 0,
  inStockOnly: false,
  onSaleOnly: false,
};

export function ShopClient() {
  const searchParams = useSearchParams();
  const { products, categories, dynamicBrands, hydrated, dbSyncing } = useStore();

  const priceCeiling = useMemo(() => {
    if (!products.length) return 50000;
    const highest = Math.max(...products.map((p) => Number(p.price) || 0));
    return Math.max(5000, Math.ceil(highest / 1000) * 1000);
  }, [products]);

  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    maxPrice: 1000000,
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      maxPrice: prev.maxPrice >= 1000000 ? priceCeiling : Math.min(prev.maxPrice, priceCeiling),
    }));
  }, [priceCeiling]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params (?category=..., ?q=..., ?sort=...)
  useEffect(() => {
    const urlCategory = searchParams.get('category');
    const urlQuery = searchParams.get('q');
    const urlSort = searchParams.get('sort');

    if (urlCategory) {
      setFilters((prev) => ({ ...prev, category: urlCategory }));
    } else {
      setFilters((prev) => ({ ...prev, category: 'all' }));
    }

    if (urlQuery !== null) {
      setSearchQuery(urlQuery);
    }

    if (urlSort) {
      setSortBy(urlSort);
    }
    setCurrentPage(1);
  }, [searchParams]);

  // Reset pagination whenever filters/search/sort change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, searchQuery, sortBy]);

  const filteredAndSortedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = products.filter((p) => {
      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (p.price > filters.maxPrice) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
      if (filters.minRating > 0 && p.rating < filters.minRating) return false;
      if (filters.inStockOnly && p.stock <= 0) return false;
      if (filters.onSaleOnly && (!p.originalPrice || p.originalPrice <= p.price)) return false;

      if (q) {
        const matchesText =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.shortDescription && p.shortDescription.toLowerCase().includes(q));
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
      sorted.sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(Boolean(b.isNewArrival)) - Number(Boolean(a.isNewArrival)));
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    }

    return sorted;
  }, [products, filters, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredAndSortedProducts, currentPage]);

  const activeCategoryObj = categories.find((c) => c.slug === filters.category);

  const handleResetFilters = () => {
    setFilters({ ...DEFAULT_FILTERS, maxPrice: priceCeiling });
    setSearchQuery('');
    setSortBy('featured');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    filters.category !== 'all' ||
    filters.maxPrice < priceCeiling ||
    filters.brands.length > 0 ||
    filters.minRating > 0 ||
    filters.inStockOnly ||
    filters.onSaleOnly ||
    searchQuery.trim() !== '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Breadcrumb & Editorial Page Header */}
      <div className="pb-8 border-b border-[#E6E1D9]">
        <nav aria-label="Breadcrumb" className="text-xs text-[#66625B] mb-3 flex items-center gap-2">
          <Link href="/" className="hover:text-[#121212]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#121212] font-medium">
            {activeCategoryObj ? activeCategoryObj.name : 'Shop Collection'}
          </span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#121212]">
              {activeCategoryObj ? activeCategoryObj.name : 'The Complete Collection'}
            </h1>
            <p className="text-sm text-[#66625B] mt-2 max-w-2xl">
              {activeCategoryObj
                ? activeCategoryObj.description
                : 'Explore tailored outerwear, engineered performance runners, Tuscan leather totes, automatic timepieces, and sculptural living objects.'}
            </p>
          </div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#66625B] font-semibold">
            Showing {filteredAndSortedProducts.length} of {products.length} Pieces
          </p>
        </div>
      </div>

      {/* Top Controls Bar: Search, Mobile Filter Trigger, Sort, Grid/List Toggle */}
      <div className="py-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 border-b border-[#E6E1D9]">
        <div className="flex items-center gap-2.5 flex-1 max-w-md">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#E6E1D9] text-xs font-semibold uppercase tracking-wider text-[#121212] cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#66625B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by keyword, brand, material..."
              aria-label="Search shop catalog"
              className="w-full pl-10 pr-8 py-2.5 rounded-full bg-white border border-[#E6E1D9] focus:border-[#121212] text-xs sm:text-sm outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#66625B] hover:text-[#121212] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort" className="text-xs text-[#66625B] hidden sm:inline">
              Sort by:
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 rounded-full bg-white border border-[#E6E1D9] text-xs sm:text-sm font-medium text-[#121212] outline-none focus:border-[#121212] cursor-pointer"
            >
              <option value="featured">Featured Curations</option>
              <option value="popular">Most Popular</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          <div className="inline-flex items-center rounded-full bg-white border border-[#E6E1D9] p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#121212] text-white'
                  : 'text-[#66625B] hover:text-[#121212]'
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
                  ? 'bg-[#121212] text-white'
                  : 'text-[#66625B] hover:text-[#121212]'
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
          <span className="text-xs text-[#66625B] mr-1">Active refinements:</span>
          {filters.category !== 'all' && (
            <button
              type="button"
              onClick={() => setFilters((p) => ({ ...p, category: 'all' }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] text-white text-xs cursor-pointer"
            >
              {activeCategoryObj?.name || filters.category} <X className="w-3 h-3" />
            </button>
          )}
          {filters.maxPrice < priceCeiling && (
            <button
              type="button"
              onClick={() => setFilters((p) => ({ ...p, maxPrice: priceCeiling }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] text-white text-xs cursor-pointer"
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
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] text-white text-xs cursor-pointer"
            >
              {brand} <X className="w-3 h-3" />
            </button>
          ))}
          {filters.minRating > 0 && (
            <button
              type="button"
              onClick={() => setFilters((p) => ({ ...p, minRating: 0 }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] text-white text-xs cursor-pointer"
            >
              {filters.minRating}+ Stars <X className="w-3 h-3" />
            </button>
          )}
          {filters.inStockOnly && (
            <button
              type="button"
              onClick={() => setFilters((p) => ({ ...p, inStockOnly: false }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] text-white text-xs cursor-pointer"
            >
              In Stock Only <X className="w-3 h-3" />
            </button>
          )}
          {filters.onSaleOnly && (
            <button
              type="button"
              onClick={() => setFilters((p) => ({ ...p, onSaleOnly: false }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] text-white text-xs cursor-pointer"
            >
              On Sale <X className="w-3 h-3" />
            </button>
          )}
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] text-white text-xs cursor-pointer"
            >
              “{searchQuery}” <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-[#B8502E] hover:underline ml-2 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Main Layout: Sidebar + Product Grid/List */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-28 bg-white p-6 rounded-3xl border border-[#E6E1D9]">
            <FilterSidebar
              categories={categories}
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
          {!hydrated || (dbSyncing && products.length === 0) ? (
            <ProductGridSkeleton count={6} />
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-12 sm:p-16 text-center max-w-xl mx-auto my-8">
              <div className="w-14 h-14 rounded-full bg-[#F3EFEA] flex items-center justify-center mx-auto mb-4">
                <PackageSearch className="w-6 h-6 text-[#66625B]" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#121212]">
                No products in catalog yet
              </h2>
              <p className="text-sm text-[#66625B] mt-2">
                Add categories and products from the Admin Dashboard (or click Seed Database in
                Admin) to display your live MongoDB catalog here.
              </p>
              <Link
                href="/admin?tab=products"
                className="mt-6 inline-block px-6 py-3 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#B8502E]"
              >
                Open Admin Dashboard
              </Link>
            </div>
          ) : filteredAndSortedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-12 sm:p-16 text-center max-w-xl mx-auto my-8">
              <div className="w-14 h-14 rounded-full bg-[#F3EFEA] flex items-center justify-center mx-auto mb-4">
                <PackageSearch className="w-6 h-6 text-[#66625B]" />
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#121212]">
                No pieces match your current filters
              </h2>
              <p className="text-sm text-[#66625B] mt-2">
                Try broadening your price ceiling, clearing brand filters, or exploring all
                departments.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-6 px-6 py-3 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest hover:bg-[#2A2A2A] cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                    : 'flex flex-col gap-5'
                }
              >
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} viewMode={viewMode} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-12 pt-8 border-t border-[#E6E1D9] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-xs text-[#66625B]">
                    Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> (
                    {filteredAndSortedProducts.length} pieces)
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => {
                        setCurrentPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-[#E6E1D9] bg-white text-xs font-medium disabled:opacity-40 hover:border-[#121212] cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Previous
                    </button>

                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => {
                            setCurrentPage(pageNum);
                            window.scrollTo({ top: 180, behavior: 'smooth' });
                          }}
                          className={`w-9 h-9 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                            currentPage === pageNum
                              ? 'bg-[#121212] text-white'
                              : 'bg-white border border-[#E6E1D9] text-[#121212] hover:border-[#121212]'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => {
                        setCurrentPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-[#E6E1D9] bg-white text-xs font-medium disabled:opacity-40 hover:border-[#121212] cursor-pointer disabled:cursor-not-allowed"
                    >
                      Next <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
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
              className="fixed inset-y-0 left-0 w-80 max-w-[88vw] bg-[#FAF8F5] z-10 p-6 overflow-y-auto shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-editorial text-2xl font-semibold">Filters</span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-2 rounded-full hover:bg-[#EFECE6]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <FilterSidebar
                categories={categories}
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
                className="mt-8 w-full py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest"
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
