'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  ArrowUpRight,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { SearchBar } from '@/components/ui/SearchBar';

export function Header() {
  const pathname = usePathname();
  const {
    categories,
    cartCount,
    wishlist,
    user,
    setIsCartOpen,
    setIsSearchOpen,
    settings,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(true);
  const [collectionsOpen, setCollectionsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setCollectionsOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop All', href: '/shop' },
    { label: 'New Arrivals', href: '/shop?sort=newest' },
    { label: 'Best Sellers', href: '/shop?sort=popular' },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF8F5]/95 backdrop-blur-md shadow-xs border-b border-[#E6E1D9]'
            : 'bg-[#FAF8F5] border-b border-[#E6E1D9]/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 lg:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Hamburger + Single-Line Responsive Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-9 h-9 -ml-1 rounded-full flex items-center justify-center text-[#121212] hover:bg-[#F3EFEA] active:bg-[#E8E2D9] transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2 group whitespace-nowrap shrink-0"
            >
              <span className="hidden min-[400px]:flex w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#121212] text-[#FAF8F5] items-center justify-center font-editorial font-bold text-base sm:text-lg tracking-tighter group-hover:bg-[#B8502E] transition-colors shrink-0">
                V
              </span>
              <span className="font-editorial text-[15px] min-[380px]:text-base sm:text-xl xl:text-2xl font-bold tracking-[0.1em] sm:tracking-[0.14em] text-[#121212] leading-none whitespace-nowrap">
                {settings?.storeName || 'MAISON VÉRA'}
              </span>
            </Link>
          </div>

          {/* Center: Single-Line Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7 shrink-0"
          >
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`text-xs uppercase tracking-[0.14em] font-semibold transition-colors py-2 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#B8502E]'
                      : 'text-[#121212] hover:text-[#B8502E]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Categories Mega Dropdown */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setCollectionsOpen(true)}
              onMouseLeave={() => setCollectionsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCollectionsOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.14em] font-semibold text-[#121212] hover:text-[#B8502E] py-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Categories</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                    collectionsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {collectionsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[540px]"
                  >
                    <div className="bg-white rounded-2xl shadow-xl border border-[#E6E1D9] p-5 grid grid-cols-2 gap-3">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/shop?category=${cat.slug}`}
                          className="group p-3 rounded-xl hover:bg-[#FAF8F5] transition-colors flex items-start justify-between gap-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#121212] group-hover:text-[#B8502E]">
                              {cat.name}
                            </p>
                            <p className="text-xs text-[#66625B] line-clamp-1 mt-0.5">
                              {cat.tagline}
                            </p>
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-[#66625B] group-hover:text-[#B8502E] shrink-0 mt-0.5" />
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right: Responsive Action Icons */}
          <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
            <div className="hidden xl:block w-48 2xl:w-56 shrink-0">
              <SearchBar inline />
            </div>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open search"
              className="xl:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#121212] hover:bg-[#F3EFEA] transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            </button>

            {user?.role === 'admin' && (
              <Link
                href="/admin"
                title="Admin Dashboard"
                className="w-9 h-9 rounded-full items-center justify-center text-[#121212] hover:bg-[#F3EFEA] transition-colors hidden md:inline-flex shrink-0"
              >
                <LayoutDashboard className="w-5 h-5" />
              </Link>
            )}

            <Link
              href={user ? '/account' : '/login'}
              aria-label="Account"
              className="w-8 h-8 sm:w-auto sm:h-9 sm:px-2 rounded-full text-[#121212] hover:bg-[#F3EFEA] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <User className="w-[18px] h-[18px] sm:w-5 sm:h-5 shrink-0" />
              {user && (
                <span className="hidden 2xl:inline text-xs font-semibold max-w-20 truncate whitespace-nowrap">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-[#121212] hover:bg-[#F3EFEA] transition-colors shrink-0"
            >
              <Heart className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-[#B8502E] text-white text-[9px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-1 sm:gap-1.5 bg-[#121212] text-[#FAF8F5] hover:bg-[#2A2A2A] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0 ml-0.5"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="text-[11px] sm:text-xs font-semibold leading-none">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <SearchBar />

      {/* Mobile Navigation Drawer — z-[80] sits cleanly above sticky Header (z-50) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.24 }}
              aria-label="Mobile navigation menu"
              className="fixed inset-y-0 left-0 w-[85vw] max-w-[330px] bg-[#FAF8F5] shadow-2xl z-10 flex flex-col justify-between overflow-y-auto"
            >
              <div className="p-5 space-y-5">
                {/* Drawer Top Bar */}
                <div className="flex items-center justify-between pb-4 border-b border-[#E6E1D9]">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#121212] text-[#FAF8F5] flex items-center justify-center font-editorial font-bold text-base">
                      V
                    </span>
                    <span className="font-editorial text-lg font-bold tracking-[0.14em] whitespace-nowrap">
                      {settings?.storeName || 'MAISON VÉRA'}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="w-9 h-9 rounded-full flex items-center justify-center bg-[#F3EFEA] text-[#121212] hover:bg-[#E6E1D9] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Mobile Quick Search Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setTimeout(() => setIsSearchOpen(true), 120);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-white border border-[#E6E1D9] text-xs text-[#66625B] cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#121212]" />
                  <span>Search products, categories, brands...</span>
                </button>

                {/* Primary Links */}
                <nav className="space-y-1">
                  {navLinks.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={link.label}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#121212] text-white'
                            : 'text-[#121212] hover:bg-[#F3EFEA]'
                        }`}
                      >
                        <span>{link.label}</span>
                        <ChevronRight className="w-4 h-4 opacity-60" />
                      </Link>
                    );
                  })}
                </nav>

                {/* Collapsible Categories Accordion */}
                <div className="pt-4 border-t border-[#E6E1D9]">
                  <button
                    type="button"
                    onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between px-2 py-1.5 text-[11px] uppercase tracking-[0.18em] text-[#66625B] font-semibold cursor-pointer"
                  >
                    <span>Shop by Category</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        mobileCategoriesOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {mobileCategoriesOpen && (
                    <div className="mt-2 space-y-1">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/shop?category=${cat.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl text-sm text-[#121212] hover:bg-[#F3EFEA] transition-colors"
                        >
                          <span>{cat.name}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#8C867C]" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="p-5 bg-white border-t border-[#E6E1D9] space-y-2">
                <Link
                  href={user ? '/account' : '/login'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] text-sm font-medium text-[#121212]"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <User className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {user ? user.name : 'Sign In / Create Account'}
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#8C867C] shrink-0" />
                </Link>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/wishlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#E6E1D9] text-xs font-semibold text-[#121212]"
                  >
                    <Heart className="w-3.5 h-3.5 text-[#B8502E]" />
                    Wishlist ({wishlist.length})
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsCartOpen(true);
                    }}
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#121212] text-white text-xs font-semibold cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Bag ({cartCount})
                  </button>
                </div>

                {user?.role === 'admin' && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#B8502E] hover:bg-[#FAF8F5]"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                    <span>Open Admin Studio</span>
                  </Link>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
