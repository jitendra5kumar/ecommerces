export const SITE_NAME = 'MAISON VÉRA';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.codemarkets.shop').replace(
  /\/+$/,
  ''
);

export const absoluteUrl = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

/** Collapse supplier-style multi-line text into a clean meta description. */
export function metaDescription(text = '', max = 155) {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

/** Page metadata with canonical, Open Graph and Twitter fields kept in step. */
export function pageMetadata({ title, description, path, image, noindex = false }) {
  const images = [{ url: image || '/opengraph-image' }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_IN',
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
