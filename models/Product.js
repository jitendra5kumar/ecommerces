import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    id: { type: String },
    userId: { type: String },
    author: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    date: { type: String },
    verified: { type: Boolean, default: false },
    title: { type: String, required: true },
    comment: { type: String, required: true },
  },
  { _id: false }
);

const ColorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    hex: { type: String, default: '#121212' },
  },
  { _id: false }
);

const SpecificationSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, default: 'Maison Véra', trim: true },
    category: { type: String, required: true, index: true },
    categoryName: { type: String, default: 'Tailored Apparel' },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: null },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    sku: { type: String, required: true, trim: true },
    isFeatured: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: true },
    badge: { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    images: { type: [String], default: [] },
    colors: { type: [ColorSchema], default: [] },
    sizes: { type: [String], default: [] },
    specifications: { type: [SpecificationSchema], default: [] },
    reviews: { type: [ReviewSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret.__v;
        // Ratings always come from stored reviews, never from a number typed in or seeded.
        const reviews = (ret.reviews || []).map(({ userId, ...review }) => review);
        ret.reviews = reviews;
        ret.reviewsCount = reviews.length;
        ret.rating = reviews.length
          ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
          : 0;
        return ret;
      },
    },
  }
);

ProductSchema.index({ createdAt: -1 });

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);
