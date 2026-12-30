import { NextResponse, after } from 'next/server';
import crypto from 'crypto';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import Coupon from '@/models/Coupon';
import Customer from '@/models/Customer';
import Setting from '@/models/Setting';
import User from '@/models/User';
import { getSession } from '@/lib/session';
import { fail, isEmail, serverError, text } from '@/lib/http';
import { rateLimit } from '@/lib/rateLimit';
import { releaseStock, reserveStock } from '@/lib/stock';
import { refreshCatalog } from '@/lib/catalog';
import { isEmailConfigured, sendOrderConfirmation } from '@/lib/email';
import { calculateTotals } from '@/utils/formatters';
import { DEFAULT_SETTINGS } from '@/constants/data';

const DELIVERY = {
  standard: 'Standard Courier (3–5 Days)',
  express: 'Express Courier (1–2 Days)',
};
// Cash on delivery is the only method with a real settlement path. Add others with their gateway.
const PAYMENT = { cod: 'Cash / Card on Delivery' };

export async function GET(request) {
  const session = await getSession(request);
  if (!session) return NextResponse.json({ success: true, dbConnected: true, orders: [] });

  try {
    await connectDB();
    let filter = {};
    if (session.role !== 'admin') {
      const user = await User.findById(session.uid);
      if (!user) return NextResponse.json({ success: true, dbConnected: true, orders: [] });
      // Emails are not verified at sign-up, so an email match alone must never reveal an order.
      // Orders from before userId existed count only if placed while this account was open.
      filter = {
        $or: [
          { userId: user.id },
          {
            userId: { $exists: false },
            customerEmail: user.email,
            createdAt: { $gte: user.createdAt },
          },
        ],
      };
    }
    const docs = await Order.find(filter).sort({ createdAt: -1 });
    return NextResponse.json({
      success: true,
      dbConnected: true,
      orders: docs.map((d) => d.toJSON()),
    });
  } catch (err) {
    return serverError(err, 'Orders could not be loaded.');
  }
}

export async function POST(request) {
  const limited = await rateLimit(request, 'order', { limit: 10, windowSeconds: 600 });
  if (limited) return limited;

  let reserved = null;
  try {
    const body = await request.json();
    const session = await getSession(request);

    const customer = {
      name: text(body.customerName, 120),
      email: text(body.customerEmail, 254).toLowerCase(),
      phone: text(body.customerPhone, 30),
    };
    const address = {
      street: text(body.addressDetails?.street, 200),
      city: text(body.addressDetails?.city, 80),
      state: text(body.addressDetails?.state, 80),
      postalCode: text(body.addressDetails?.postalCode, 20),
      country: text(body.addressDetails?.country, 60) || 'India',
    };
    if (!customer.name || !isEmail(customer.email) || customer.phone.replace(/\D/g, '').length < 7) {
      return fail(400, 'Please give your name, a valid email and a phone number.');
    }
    if (!address.street || !address.city || !address.state || !address.postalCode) {
      return fail(400, 'Please complete the delivery address.');
    }
    const paymentMethod = Object.hasOwn(PAYMENT, body.paymentMethod) && PAYMENT[body.paymentMethod];
    if (!paymentMethod) return fail(400, 'That payment method is not available.');
    const shippingMethod = body.shippingMethod === 'express' ? 'express' : 'standard';

    const lines = Array.isArray(body.items) ? body.items : [];
    if (lines.length === 0 || lines.length > 50) return fail(400, 'Your bag is empty.');

    await connectDB();
    const ids = lines.map((l) => String(l?.productId)).filter(mongoose.isValidObjectId);
    const products = new Map((await Product.find({ _id: { $in: ids } })).map((p) => [p.id, p]));

    const items = [];
    for (const line of lines) {
      const product = products.get(String(line?.productId));
      if (!product) return fail(409, 'An item in your bag is no longer sold. Please remove it.');
      const quantity = Number(line.quantity);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return fail(400, `Please check the quantity of ${product.name}.`);
      }
      const size = text(line.selectedSize, 40);
      const color = text(line.selectedColor, 60);
      if (
        (product.sizes.length && !product.sizes.includes(size)) ||
        (product.colors.length && !product.colors.some((c) => c.name === color))
      ) {
        return fail(409, `${product.name} is no longer available in that size or colour.`);
      }
      items.push({
        productId: product.id,
        slug: product.slug,
        brand: product.brand,
        name: product.name,
        price: product.price,
        quantity,
        selectedSize: size || 'One Size',
        selectedColor: color || 'Standard',
        image: product.images[0] || '',
      });
    }

    const code = text(body.couponCode, 40).toUpperCase();
    const coupon = code ? await Coupon.findOne({ code }) : null;
    if (code && !coupon) return fail(409, 'That promo code is not valid.');
    const settings = (await Setting.findOne({ key: 'global' })) || DEFAULT_SETTINGS;
    const totals = calculateTotals({ items, settings, shippingMethod, coupon });
    if (totals.couponError) return fail(409, totals.couponError);
    // Never charge more than the shopper agreed to on screen.
    if (Number(body.expectedTotal) !== totals.total) {
      return fail(409, 'Prices or delivery fees changed. Please review the new total.', {
        code: 'TOTAL_CHANGED',
      });
    }

    const soldOut = await reserveStock(items);
    if (soldOut) {
      return fail(409, `${soldOut.name} does not have enough stock for that quantity.`, {
        code: 'OUT_OF_STOCK',
      });
    }
    reserved = items;

    const now = new Date();
    const shippingAddress = `${address.street}, ${address.city}, ${address.state} ${address.postalCode}, ${address.country}`;
    const created = await Order.create({
      orderNumber: `ORD-${crypto.randomInt(10_000_000, 100_000_000)}`,
      userId: session?.role === 'customer' ? String(session.uid) : '',
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      date: now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }),
      placedAt: now.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'Pending',
      statusHistory: [{ status: 'Pending', at: now }],
      stockReserved: true,
      deliveryMethod: DELIVERY[shippingMethod],
      paymentMethod,
      paymentStatus: 'Due on delivery',
      couponCode: coupon?.code || null,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      discount: totals.discount,
      total: totals.total,
      shippingAddress,
      billingAddress: text(body.billingAddress, 400) || shippingAddress,
      addressDetails: address,
      items,
    });
    reserved = null; // the order now owns the stock

    // The order is saved. Bookkeeping must not turn it into an error the shopper would retry.
    try {
      if (coupon) await Coupon.updateOne({ _id: coupon._id }, { $inc: { usageCount: 1 } });
      await recordCustomer({ customer, address, shippingAddress, total: totals.total });
    } catch (err) {
      console.error('[orders] bookkeeping failed for', created.orderNumber, err.message);
    }
    refreshCatalog();
    const emailed = isEmailConfigured();
    if (emailed) {
      after(() =>
        sendOrderConfirmation(created).catch((err) => console.error('[email]', err.message))
      );
    }

    return NextResponse.json(
      { success: true, dbConnected: true, order: created.toJSON(), emailed },
      { status: 201 }
    );
  } catch (err) {
    if (reserved) await releaseStock(reserved).catch((e) => console.error('[stock]', e.message));
    return serverError(err, 'Your order could not be placed. You have not been charged.');
  }
}

async function recordCustomer({ customer, address, shippingAddress, total }) {
  const doc = await Customer.findOneAndUpdate(
    { email: customer.email },
    {
      $set: {
        name: customer.name,
        phone: customer.phone,
        address: shippingAddress,
        location: `${address.city}, ${address.country}`,
      },
      $inc: { ordersCount: 1, totalSpent: total },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const tier =
    doc.totalSpent >= 100000 ? 'VIP Noir' : doc.totalSpent >= 40000 ? 'Gold Atelier' : doc.tier;
  if (tier !== doc.tier) await Customer.updateOne({ _id: doc._id }, { $set: { tier } });
}
