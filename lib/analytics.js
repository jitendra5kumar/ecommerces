// Nothing loads or sends until an ID is configured AND the visitor accepts (see Analytics.jsx).
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || '';
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '';
export const CONSENT_KEY = 'mv_analytics_consent';

const META_EVENTS = {
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
  newsletter_signup: 'Lead',
};

export function trackEvent(name, { items = [], value, ...rest } = {}) {
  if (typeof window === 'undefined') return;
  const total = value ?? items.reduce((sum, i) => sum + i.price * (i.quantity || 1), 0);
  const commerce = items.length > 0 || value !== undefined;

  window.gtag?.('event', name, {
    ...(commerce ? { currency: 'INR', value: total } : {}),
    ...(rest.transactionId ? { transaction_id: rest.transactionId } : {}),
    ...(rest.shipping !== undefined ? { shipping: rest.shipping } : {}),
    ...(rest.coupon ? { coupon: rest.coupon } : {}),
    ...(items.length
      ? {
          items: items.map((i) => ({
            item_id: i.id,
            item_name: i.name,
            item_brand: i.brand,
            price: i.price,
            quantity: i.quantity || 1,
          })),
        }
      : {}),
  });

  if (META_EVENTS[name]) {
    window.fbq?.(
      'track',
      META_EVENTS[name],
      commerce
        ? { currency: 'INR', value: total, content_type: 'product', content_ids: items.map((i) => i.id) }
        : {}
    );
  }
}
