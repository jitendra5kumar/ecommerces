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
  const [collectionsOpen, setCollectionsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setCollectionsOpen(false);
  }, [pathname]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop All', href: '/shop' },
    { label: 'New Arrivals', href: '/shop?sort=newest' },
    { label: 'Best Sellers', href: '/shop?sort=popular' },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF8F5]/95 backdrop-blur-md shadow-xs border-b border-[#E6E1D9]'
            : 'bg-[#FAF8F5] border-b border-[#E6E1D9]/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3 xl:gap-6">
          {/* Left: Mobile Menu + Single-Line Brand Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-full text-[#121212] hover:bg-[#F3EFEA] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 group whitespace-nowrap shrink-0">
              <span className="w-8 h-8 rounded-lg bg-[#121212] text-[#FAF8F5] flex items-center justify-center font-editorial font-bold text-lg tracking-tighter group-hover:bg-[#B8502E] transition-colors shrink-0">
                V
              </span>
              <span className="font-editorial text-lg sm:text-xl xl:text-2xl font-bold tracking-[0.14em] text-[#121212] leading-none whitespace-nowrap">
                {settings?.storeName || 'MAISON VÉRA'}
              </span>
            </Link>
          </div>

          {/* Center: Single-Line Primary Navigation */}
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

            {/* Collections Mega Dropdown */}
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

          {/* Right: Inline Search + Action Icons (Single Line, No Wrap) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div className="hidden xl:block w-48 2xl:w-56 shrink-0">
              <SearchBar inline />
            </div>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Open search"
              className="xl:hidden p-2 rounded-full text-[#121212] hover:bg-[#F3EFEA] transition-colors cursor-pointer shrink-0"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/admin"
              title="Admin Dashboard"
              className="p-2 rounded-full text-[#121212] hover:bg-[#F3EFEA] transition-colors hidden sm:inline-flex shrink-0"
            >
              <LayoutDashboard className="w-5 h-5" />
            </Link>

            <Link
              href={user ? '/account' : '/login'}
              aria-label="Account"
              className="p-2 rounded-full text-[#121212] hover:bg-[#F3EFEA] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <User className="w-5 h-5 shrink-0" />
              {user && (
                <span className="hidden 2xl:inline text-xs font-semibold max-w-20 truncate whitespace-nowrap">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </Link>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-full text-[#121212] hover:bg-[#F3EFEA] transition-colors shrink-0"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#B8502E] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-1.5 bg-[#121212] text-[#FAF8F5] hover:bg-[#2A2A2A] px-3.5 py-2 rounded-full transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="text-xs font-semibold">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <SearchBar />

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-80 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="fixed inset-y-0 left-0 w-80 max-w-[86vw] bg-[#FAF8F5] shadow-2xl z-10 flex flex-col justify-between p-6 overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-5 border-b border-[#E6E1D9]">
                  <span className="font-editorial text-xl font-bold tracking-[0.14em] whitespace-nowrap">
                    MAISON VÉRA
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="p-2 rounded-full hover:bg-[#EFECE6]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="mt-6 space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.label}
                      href={link.href}
                      className="block py-2.5 text-base font-medium text-[#121212] hover:text-[#B8502E]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-[#E6E1D9]">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#66625B] font-semibold mb-3">
                    Shop by Department
                  </p>
                  <div className="space-y-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/shop?category=${cat.slug}`}
                        className="block py-1.5 text-sm text-[#121212] hover:text-[#B8502E]"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#E6E1D9] space-y-2.5">
                <Link
                  href={user ? '/account' : '/login'}
                  className="flex items-center gap-2.5 py-2 text-sm font-medium text-[#121212]"
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {user ? `My Account (${user.name})` : 'Sign In / Create Account'}
                  </span>
                </Link>
                <Link
                  href="/wishlist"
                  className="flex items-center gap-2.5 py-2 text-sm font-medium text-[#121212]"
                >
                  <Heart className="w-4 h-4 shrink-0" />
                  <span>Saved Wishlist ({wishlist.length})</span>
                </Link>
                <Link
                  href="/admin"
                  className="flex items-center gap-2.5 py-2 text-sm font-semibold text-[#B8502E]"
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" />
                  <span>Admin Dashboard</span>
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
