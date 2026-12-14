'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import {
  ShoppingBag,
  Heart,
  Zap,
  Truck,
  ShieldCheck,
  RefreshCw,
  Check,
  Minus,
  Plus,
  Ruler,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Share2,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatPrice, getDiscountPercentage } from '@/utils/formatters';
import { Rating } from '@/components/ui/Rating';
import { ProductCard } from '@/components/product/ProductCard';

export function ProductDetailClient({ slug }) {
  const router = useRouter();
  const {
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    addProductReview,
    user,
    showToast,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) || null,
    [products, slug]
  );

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specifications');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [slug]);

  useEffect(() => {
    if (product) {
      setActiveImgIdx(0);
      setSelectedColor(product.colors?.[0]?.name || 'Standard');
      setSelectedSize(product.sizes?.[0] || 'One Size');
      setQuantity(1);
    }
  }, [product]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      author: user?.name || '',
      title: '',
      comment: '',
    },
  });

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter(
      (p) => p.category === product.category && p.id !== product.id
    );
    const others = products.filter(
      (p) => p.category !== product.category && p.id !== product.id
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl font-semibold text-[#121212]">
          Piece Not Found in Archive
        </h1>
        <p className="text-sm text-[#66625B] mt-2">
          The product you are looking for may have been retired or moved.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block px-7 py-3.5 rounded-full bg-[#121212] text-white text-xs font-semibold uppercase tracking-widest"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const isOutOfStock = product.stock <= 0;
  const discountPct = getDiscountPercentage(product.price, product.originalPrice);
  const images = product.images?.length ? product.images : [];

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity, selectedSize, selectedColor, false);
    router.push('/checkout');
  };

  const onSubmitReview = (data) => {
    addProductReview(product.id, {
      ...data,
      rating: reviewRating,
    });
    reset();
    setReviewRating(5);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#66625B] mb-8 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-[#121212]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[#121212]">
          Shop
        </Link>
        <span>/</span>
        <Link
          href={`/shop?category=${product.category}`}
          className="hover:text-[#121212]"
        >
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-[#121212] font-medium truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible">
              {images.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImgIdx(idx)}
                  className={`relative w-20 h-24 rounded-2xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                    activeImgIdx === idx
                      ? 'border-[#121212] shadow-sm'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Main Active Image */}
          <div className="relative flex-1 aspect-4/5 rounded-3xl overflow-hidden bg-[#F3EFEA] border border-[#E6E1D9]">
            <Image
              src={images[activeImgIdx] || images[0]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />

            {discountPct > 0 && (
              <span className="absolute top-4 left-4 bg-[#B8502E] text-white text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full">
                Save {discountPct}%
              </span>
            )}

            {images.length > 1 && (
              <div className="absolute bottom-4 right-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveImgIdx((i) => (i - 1 + images.length) % images.length)
                  }
                  aria-label="Previous image"
                  className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#121212] flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImgIdx((i) => (i + 1) % images.length)}
                  aria-label="Next image"
                  className="w-10 h-10 rounded-full bg-white/90 hover:bg-white text-[#121212] flex items-center justify-center shadow-md cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Product Purchase Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.2em] text-[#B8502E] font-semibold">
                {product.brand}
              </span>
              <span className="text-xs text-[#66625B]">SKU: {product.sku}</span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#121212] mt-1.5 leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 mt-3">
              <a
                href="#reviews-section"
                onClick={() => setActiveTab('reviews')}
                className="inline-flex items-center gap-2 hover:opacity-80"
              >
                <Rating value={product.rating} size="sm" showValue />
                <span className="text-xs text-[#66625B] underline">
                  {product.reviewsCount} Verified Reviews
                </span>
              </a>

              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  isOutOfStock
                    ? 'bg-red-100 text-red-700'
                    : product.stock <= 10
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {isOutOfStock
                  ? 'Currently Sold Out'
                  : product.stock <= 10
                  ? `Low Stock — Only ${product.stock} Left`
                  : `In Stock (${product.stock} available)`}
              </span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3 pb-5 border-b border-[#E6E1D9]">
            <span className="text-3xl font-semibold text-[#121212]">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <>
                <span className="text-lg text-[#8C867C] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="text-xs font-semibold text-[#B8502E] bg-[#B8502E]/10 px-2.5 py-1 rounded-full">
                  You Save {formatPrice(product.originalPrice - product.price)}
                </span>
              </>
            )}
          </div>

          <p className="text-sm sm:text-[15px] text-[#4E4B45] leading-relaxed">
            {product.description}
          </p>

          {/* Color Variant Selector */}
          {product.colors?.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-wider text-[#66625B] mb-2.5">
                Colorway: <strong className="text-[#121212]">{selectedColor}</strong>
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center border transition-transform cursor-pointer ${
                      selectedColor === c.name
                        ? 'ring-2 ring-[#121212] ring-offset-2 scale-105'
                        : 'border-black/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                    aria-label={`Select color ${c.name}`}
                  >
                    {selectedColor === c.name && (
                      <Check className="w-4 h-4 text-white mix-blend-difference" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Variant Selector */}
          {product.sizes?.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs uppercase tracking-wider text-[#66625B]">
                  Select Size: <strong className="text-[#121212]">{selectedSize}</strong>
                </p>
                {product.sizes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#121212] underline hover:text-[#B8502E] cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" /> Size & Fit Guide
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`min-w-14 px-4 py-2.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      selectedSize === sz
                        ? 'bg-[#121212] text-white border-[#121212]'
                        : 'bg-white text-[#121212] border-[#E6E1D9] hover:border-[#121212]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Bag + Wishlist */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center bg-white border border-[#E6E1D9] rounded-full px-3 py-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-1.5 text-[#121212] hover:text-[#B8502E] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 10, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-1.5 text-[#121212] hover:text-[#B8502E] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() =>
                  addToCart(product, quantity, selectedSize, selectedColor, true)
                }
                className="flex-1 py-4 px-6 rounded-full bg-[#121212] hover:bg-[#2A2A2A] text-white disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {isOutOfStock ? 'Out of Stock' : 'Add to Bag'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`p-4 rounded-full border transition-colors cursor-pointer ${
                  wishlisted
                    ? 'bg-[#B8502E] border-[#B8502E] text-white'
                    : 'bg-white border-[#E6E1D9] text-[#121212] hover:border-[#121212]'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Buy Now Express Button */}
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleBuyNow}
              className="w-full py-4 px-6 rounded-full bg-[#B8502E] hover:bg-[#993F22] text-white disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Delivery & Authenticity Assurances */}
          <div className="bg-white rounded-2xl border border-[#E6E1D9] p-4 space-y-3 text-xs text-[#4E4B45]">
            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-[#121212] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#121212]">
                  Complimentary Express Delivery on Orders ₹2,999+
                </p>
                <p className="text-[#66625B] mt-0.5">
                  Dispatched within 24 hours from our nearest fulfillment atelier (2–4 business days).
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 pt-2.5 border-t border-[#F3EFEA]">
              <RefreshCw className="w-4 h-4 text-[#121212] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#121212]">30-Day Complimentary Returns & Exchanges</p>
                <p className="text-[#66625B] mt-0.5">
                  Includes prepaid courier return label inside every parcel.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2.5 border-t border-[#F3EFEA]">
              <span className="inline-flex items-center gap-2 text-[#121212] font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-700" /> 2-Year Maison Véra Craft Warranty
              </span>
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href);
                  }
                  showToast('Product link copied to clipboard!');
                }}
                className="inline-flex items-center gap-1 text-[#66625B] hover:text-[#121212] cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Share
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Tabs: Specifications, Delivery Info, Customer Reviews */}
      <div id="reviews-section" className="mt-18 pt-12 border-t border-[#E6E1D9]">
        <div className="flex flex-wrap gap-2 border-b border-[#E6E1D9] pb-4">
          {[
            { id: 'specifications', label: 'Specifications & Materials' },
            { id: 'delivery', label: 'Shipping, Duties & Care' },
            {
              id: 'reviews',
              label: `Client Reviews (${product.reviews?.length || product.reviewsCount})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#121212] text-white'
                  : 'bg-white border border-[#E6E1D9] text-[#121212] hover:border-[#121212]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {activeTab === 'specifications' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-3">
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                  Artisanal Construction
                </h2>
                <p className="text-sm text-[#66625B] leading-relaxed">
                  Every Maison Véra and partner-atelier piece undergoes multi-point quality
                  inspection and uses certified traceable raw materials.
                </p>
              </div>
              <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E6E1D9] divide-y divide-[#F3EFEA] overflow-hidden">
                {(product.specifications || []).map((spec) => (
                  <div
                    key={spec.label}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                  >
                    <span className="font-semibold text-[#121212]">{spec.label}</span>
                    <span className="text-[#66625B]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'delivery' && (
            <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#121212] mb-2">
                  Dispatch & Transit
                </h3>
                <p className="text-[#66625B] leading-relaxed">
                  Standard Shipping (₹199, free over ₹2,999): 3–5 business days. Express Courier
                  (₹499): 1–2 business days with signature upon delivery.
                </p>
              </div>
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#121212] mb-2">
                  Taxes & International Duties
                </h3>
                <p className="text-[#66625B] leading-relaxed">
                  All orders shipped to North America, the European Union, the UK, and Japan ship
                  DDP (Delivered Duty Paid) with zero surprise customs fees.
                </p>
              </div>
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#121212] mb-2">
                  Packaging & Gifting
                </h3>
                <p className="text-[#66625B] leading-relaxed">
                  Delivered in FSC-certified archival boxes with organic cotton dust bags or
                  breathable garment covers.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Existing Reviews */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white rounded-3xl border border-[#E6E1D9] p-6 flex items-center justify-between">
                  <div>
                    <p className="font-editorial text-4xl font-bold text-[#121212]">
                      {Number(product.rating).toFixed(1)} / 5.0
                    </p>
                    <p className="text-xs text-[#66625B] mt-1">
                      Based on {product.reviewsCount} verified client ratings
                    </p>
                  </div>
                  <Rating value={product.rating} size="md" />
                </div>

                {product.reviews && product.reviews.length > 0 ? (
                  product.reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="bg-white rounded-2xl border border-[#E6E1D9] p-6 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <Rating value={rev.rating} size="xs" />
                        <span className="text-xs text-[#8C867C]">{rev.date}</span>
                      </div>
                      <h4 className="text-base font-semibold text-[#121212]">{rev.title}</h4>
                      <p className="text-sm text-[#4E4B45] leading-relaxed">{rev.comment}</p>
                      <div className="flex items-center gap-2 pt-1 text-xs text-[#66625B]">
                        <span className="font-semibold text-[#121212]">{rev.author}</span>
                        {rev.verified && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified Buyer
                          </span>
                        )}
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="bg-white rounded-2xl border border-[#E6E1D9] p-8 text-center">
                    <p className="text-sm font-medium text-[#121212]">
                      Be the first to share an editorial review on this piece.
                    </p>
                    <p className="text-xs text-[#66625B] mt-1">
                      Submit your feedback using the form to help fellow collectors.
                    </p>
                  </div>
                )}
              </div>

              {/* Write a Review Form */}
              <div className="lg:col-span-5">
                <form
                  onSubmit={handleSubmit(onSubmitReview)}
                  noValidate
                  className="bg-white rounded-3xl border border-[#E6E1D9] p-6 sm:p-8 space-y-4"
                >
                  <h3 className="font-editorial text-2xl font-semibold text-[#121212]">
                    Write a Client Review
                  </h3>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-2">
                      Your Rating
                    </label>
                    <Rating
                      value={reviewRating}
                      size="md"
                      interactive
                      onChange={setReviewRating}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Camille L."
                      {...register('author', { required: 'Please enter your name.' })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                    />
                    {errors.author && (
                      <p className="text-xs text-red-600 mt-1">{errors.author.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                      Review Headline
                    </label>
                    <input
                      type="text"
                      placeholder="Summarize your impression"
                      {...register('title', { required: 'Please add a review title.' })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                    />
                    {errors.title && (
                      <p className="text-xs text-red-600 mt-1">{errors.title.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#66625B] mb-1.5">
                      Detailed Feedback
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Comment on fit, material quality, craftsmanship..."
                      {...register('comment', {
                        required: 'Please share your experience (minimum 10 characters).',
                        minLength: {
                          value: 10,
                          message: 'Review should be at least 10 characters.',
                        },
                      })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D9] text-sm outline-none focus:border-[#121212]"
                    />
                    {errors.comment && (
                      <p className="text-xs text-red-600 mt-1">{errors.comment.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-full bg-[#121212] hover:bg-[#2A2A2A] text-white text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer"
                  >
                    Publish Review
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-20 pt-14 border-t border-[#E6E1D9]">
        <div className="flex items-end justify-between mb-8">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#B8502E] font-semibold">
              Complete The Look
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#121212] mt-1">
              You May Also Appreciate
            </h2>
          </div>
          <Link
            href={`/shop?category=${product.category}`}
            className="text-xs font-semibold uppercase tracking-wider text-[#121212] hover:text-[#B8502E]"
          >
            View More →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 border border-[#E6E1D9] shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6E1D9]">
              <h3 className="font-editorial text-2xl font-semibold">
                Maison Véra Size & Fit Guide
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="p-2 rounded-full hover:bg-[#F3EFEA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#66625B] mt-3">
              Measurements reflect body dimensions in inches / centimeters. For an oversized
              drape, select one size up.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E6E1D9] text-[#66625B] uppercase">
                    <th className="py-2.5">Size</th>
                    <th className="py-2.5">Chest</th>
                    <th className="py-2.5">Waist</th>
                    <th className="py-2.5">EU Equiv.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3EFEA]">
                  {[
                    ['XS', '34–36"', '27–29"', '44'],
                    ['S', '36–38"', '29–31"', '46'],
                    ['M', '38–40"', '31–33"', '48–50'],
                    ['L', '41–43"', '34–36"', '52'],
                    ['XL', '44–46"', '37–39"', '54'],
                  ].map(([s, c, w, eu]) => (
                    <tr key={s}>
                      <td className="py-2.5 font-semibold">{s}</td>
                      <td className="py-2.5">{c}</td>
                      <td className="py-2.5">{w}</td>
                      <td className="py-2.5">{eu}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
