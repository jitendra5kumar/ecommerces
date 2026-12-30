import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, default: '' },
    date: { type: String, required: true },
    placedAt: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Processing',
    },
    deliveryMethod: { type: String, default: 'Standard Courier (3–5 Days)' },
    paymentMethod: { type: String, required: true },
    // Account that placed the order; '' for guests. Absent on orders from before this field existed.
    userId: { type: String, index: true },
    paymentStatus: { type: String, enum: ['Due on delivery', 'Paid', 'Refunded'] },
    trackingCarrier: { type: String, default: '' },
    trackingNumber: { type: String, default: '' },
    statusHistory: [{ _id: false, status: String, at: { type: Date, default: Date.now } }],
    // True while this order holds stock, so cancelling returns it exactly once.
    stockReserved: { type: Boolean, default: false },
    couponCode: { type: String, default: null },
    subtotal: { type: Number, required: true },
    shipping: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    shippingAddress: { type: String, required: true },
    billingAddress: { type: String, default: '' },
    addressDetails: {
      street: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
    items: [
      {
        productId: String,
        slug: String,
        brand: String,
        name: String,
        price: Number,
        quantity: Number,
        selectedSize: String,
        selectedColor: String,
        image: String,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret.orderNumber || ret._id.toString();
        delete ret.__v;
        return ret;
      },
    },
  }
);

OrderSchema.index({ customerEmail: 1, createdAt: -1 });

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
