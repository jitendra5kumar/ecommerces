import { getCatalog } from '@/lib/catalog';
import { SITE_NAME, SITE_URL, absoluteUrl } from '@/lib/site';
import { getDiscountPercentage } from '@/utils/formatters';

export const revalidate = 3600;

const esc = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]
  );

/** Google Merchant Center product feed. */
export async function GET() {
  const { products, ok } = await getCatalog();
  if (!ok) return new Response('Catalogue unavailable', { status: 503 });
  const items = products
    .filter((p) => p.images.length > 0)
    .map((p) => {
      const onSale = getDiscountPercentage(p.price, p.originalPrice) > 0;
      return `<item>
<g:id>${esc(p.id)}</g:id>
<g:title>${esc(p.name.slice(0, 150))}</g:title>
<g:description>${esc((p.description || p.name).slice(0, 4900))}</g:description>
<g:link>${esc(absoluteUrl(`/product/${p.slug}`))}</g:link>
<g:image_link>${esc(p.images[0])}</g:image_link>
${p.images.slice(1, 10).map((src) => `<g:additional_image_link>${esc(src)}</g:additional_image_link>`).join('\n')}
<g:availability>${p.stock > 0 ? 'in_stock' : 'out_of_stock'}</g:availability>
<g:price>${(onSale ? p.originalPrice : p.price).toFixed(2)} INR</g:price>
${onSale ? `<g:sale_price>${p.price.toFixed(2)} INR</g:sale_price>` : ''}
<g:brand>${esc(p.brand)}</g:brand>
<g:condition>new</g:condition>
<g:identifier_exists>no</g:identifier_exists>
<g:product_type>${esc(p.categoryName)}</g:product_type>
</item>`;
    })
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>
<title>${esc(SITE_NAME)}</title><link>${esc(SITE_URL)}</link><description>Product feed</description>
${items}
</channel></rss>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
}
