import mongoose from 'mongoose';

const SettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    storeName: { type: String, default: 'MAISON VÉRA' },
    tagline: { type: String, default: '' },
    supportEmail: { type: String, default: '' },
    supportPhone: { type: String, default: '' },
    freeShippingThreshold: { type: Number, default: 2999 },
    standardShippingFee: { type: Number, default: 199 },
    expressShippingFee: { type: Number, default: 499 },
    currency: { type: String, default: 'INR' },
    announcementText: { type: String, default: '' },
    heroEyebrow: { type: String, default: '' },
    heroTitle: { type: String, default: '' },
    heroSubtitle: { type: String, default: '' },
    heroImage: { type: String, default: '' },
    promoTitle: { type: String, default: '' },
    promoCode: { type: String, default: '' },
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
