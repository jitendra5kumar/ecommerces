import mongoose from 'mongoose';

const CouponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: {
      type: String,
      enum: ['percentage', 'fixed', 'shipping'],
      default: 'percentage',
    },
    value: { type: Number, required: true, min: 0 },
    minOrder: { type: Number, default: 0, min: 0 },
    description: { type: String, default: '' },
    active: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
    expiresAt: { type: String, default: '2027-12-31' },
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

export default mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema);
