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

export function calculateCouponDiscount(coupon, subtotal, shippingCost = 0) {
  if (!coupon || !coupon.active) {
    return { discountAmount: 0, freeShipping: false, error: 'Invalid or inactive coupon code.' };
  }
  if (coupon.minOrder && subtotal < coupon.minOrder) {
    return {
      discountAmount: 0,
      freeShipping: false,
      error: `Minimum order of ${formatPrice(coupon.minOrder)} required for ${coupon.code}.`,
    };
  }
  if (coupon.type === 'percentage') {
    return {
      discountAmount: Math.round((subtotal * coupon.value) / 100),
      freeShipping: false,
      error: null,
    };
  }
  if (coupon.type === 'fixed') {
    return {
      discountAmount: Math.min(coupon.value, subtotal),
      freeShipping: false,
      error: null,
    };
  }
  if (coupon.type === 'shipping') {
    return {
      discountAmount: shippingCost,
      freeShipping: true,
      error: null,
    };
  }
  return { discountAmount: 0, freeShipping: false, error: null };
}
