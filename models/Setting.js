import mongoose from 'mongoose';

const SettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    storeName: { type: String, default: 'MAISON VÉRA' },
    tagline: { type: String, default: 'Architectural Luxury & Modern Essentials' },
    supportEmail: { type: String, default: 'concierge@maisonvera.com' },
    supportPhone: { type: String, default: '+91 1800-555-VERA' },
    freeShippingThreshold: { type: Number, default: 2999 },
    standardShippingFee: { type: Number, default: 199 },
    expressShippingFee: { type: Number, default: 499 },
    currency: { type: String, default: 'INR' },
    announcementText: {
      type: String,
      default:
        'WINTER ATELIER SALE — Flat 20% Off Orders ₹4,999+ with Code VERA20 • Free Shipping Over ₹2,999',
    },
    heroEyebrow: { type: String, default: 'Seasonal Collection' },
    heroTitle: { type: String, default: 'Architectural Tailoring & Modern Craft.' },
    heroSubtitle: {
      type: String,
      default:
        'Discover curated apparel, footwear, leather goods, fine timepieces, and living objects.',
    },
    heroImage: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=85',
    },
    promoTitle: {
      type: String,
      default: 'Seasonal Atelier Event — Enjoy 20% Off Orders Over ₹4,999.',
    },
    promoCode: { type: String, default: 'VERA20' },
    maintenanceMode: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

export default mongoose.models.Setting || mongoose.model('Setting', SettingSchema);
