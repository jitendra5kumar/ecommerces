export function formatPrice(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num);
}

export function getDiscountPercentage(price, originalPrice) {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function slugify(text = '') {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Public category URL, built from the display name so it matches what the page is about. */
export function categoryPath(category) {
  return `/category/${slugify(category?.name) || category?.slug || ''}`;
}

/** "Expires 31 Mar" means the code still works on 31 March, in India. */
export function isCouponLive(coupon, now = Date.now()) {
  if (!coupon?.active) return false;
  if (!coupon.expiresAt) return true;
  const end = Date.parse(`${String(coupon.expiresAt).slice(0, 10)}T23:59:59+05:30`);
  return Number.isNaN(end) || now <= end;
}

/** Real reviews only: a product nobody has reviewed has no rating to show. */
export function hasRating(product) {
  return Number(product?.reviewsCount) > 0 && Number(product?.rating) > 0;
}

/**
 * The one place totals are worked out. The browser uses it for previews; the orders API uses it
 * with database prices to decide what the customer actually owes.
 */
export function calculateTotals({ items, settings, shippingMethod = 'standard', coupon = null }) {
  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  const fee = (value, fallback) => {
    const n = Number(value);
    return value === undefined || value === null || value === '' || Number.isNaN(n) ? fallback : n;
  };

  let baseShipping = 0;
  if (items.length > 0) {
    if (shippingMethod === 'express') baseShipping = fee(settings?.expressShippingFee, 499);
    else if (subtotal < fee(settings?.freeShippingThreshold, 2999))
      baseShipping = fee(settings?.standardShippingFee, 199);
  }

  let discount = 0;
  let shipping = baseShipping;
  let couponError = null;
  if (coupon) {
    if (!isCouponLive(coupon)) {
      couponError = 'This promo code is no longer active.';
    } else if (coupon.minOrder && subtotal < coupon.minOrder) {
      couponError = `${coupon.code} needs a minimum order of ${formatPrice(coupon.minOrder)}.`;
    } else if (coupon.type === 'percentage') {
      discount = Math.min(subtotal, Math.round((subtotal * coupon.value) / 100));
    } else if (coupon.type === 'fixed') {
      discount = Math.min(subtotal, coupon.value);
    } else if (coupon.type === 'shipping') {
      shipping = 0;
    }
  }

  return {
    subtotal,
    baseShipping,
    shipping,
    discount,
    total: Math.max(0, subtotal - discount + shipping),
    couponError,
  };
}
