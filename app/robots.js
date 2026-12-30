import { absoluteUrl } from '@/lib/site';

export default function robots() {
  return {
    // Bag, account and similar pages stay crawlable so that their noindex tag can be read.
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
