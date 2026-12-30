import { cleanName } from '@/utils/productText';

// The first version of this store shipped sample copy (cashmere coats, Swiss watches, a fictional
// phone number) into the database. Those exact strings do not describe the real catalogue, so the
// public site treats them as "not set". Anything edited in the admin panel is shown as written.
const SAMPLE_SETTINGS = {
  tagline: ['Architectural Luxury & Modern Essentials'],
  supportEmail: ['concierge@maisonvera.com'],
  supportPhone: ['+91 1800-555-VERA'],
  heroEyebrow: ['Seasonal Collection'],
  heroTitle: ['Architectural Tailoring & Modern Craft.'],
  heroSubtitle: [
    'Discover curated apparel, footwear, leather goods, fine timepieces, and living objects.',
  ],
  heroImage: [
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85',
  ],
};

const SAMPLE_CATEGORY_COPY = new Set([
  'Architectural silhouettes & natural fibers',
  'Precision-cut outerwear, merino knitwear, and relaxed tailoring crafted in small batches.',
  'Engineered comfort meets Italian craft',
  'From sculpted minimal runners to hand-welted calfskin boots built for every terrain.',
  'Full-grain leather essentials',
  'Structured totes, weekender duffels, and modular crossbody bags that develop patina over time.',
]);

// Pre-filled by the old "add product" form, never confirmed for any product.
const SAMPLE_SPEC_VALUES = new Set([
  'Traceable Natural Fibers',
  'Small-Batch Atelier',
  'Artisan Small-Batch Production',
]);

export function publicSettings(settings = {}) {
  const out = { ...settings };
  for (const [key, samples] of Object.entries(SAMPLE_SETTINGS)) {
    if (samples.includes(out[key])) out[key] = '';
  }
  return out;
}

export function publicCategory(category) {
  const clean = (text) => (SAMPLE_CATEGORY_COPY.has(text) ? '' : text || '');
  return {
    ...category,
    tagline: clean(category.tagline),
    description: clean(category.description),
  };
}

const normaliseHex = (hex) => {
  const match = /^#*([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex || '').trim());
  return match ? `#${match[1]}` : '#8C867C';
};

export function publicProduct(product) {
  return {
    ...product,
    name: cleanName(product.name),
    supplierName: product.name,
    colors: (product.colors || []).map((c) => ({ ...c, hex: normaliseHex(c.hex) })),
    specifications: (product.specifications || []).filter((s) => !SAMPLE_SPEC_VALUES.has(s.value)),
  };
}
