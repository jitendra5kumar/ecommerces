import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Order from '@/models/Order';
import Product from '@/models/Product';
import Coupon from '@/models/Coupon';
import Customer from '@/models/Customer';
import { getSession } from '@/lib/session';

export async function GET(request) {
  const session = await getSession(request);
  if (!session) {
    return NextResponse.json({ success: true, dbConnected: true, orders: [] });
  }

  try {
    await connectDB();
    // Admin sees every order; customers only see their own.
    const filter =
      session.role === 'admin' ? {} : { customerEmail: String(session.email).toLowerCase() };
    const docs = await Order.find(filter).sort({ createdAt: -1 });
    return NextResponse.json({
      success: true,
      dbConnected: true,
      orders: docs.map((d) => d.toJSON()),
    });
  } catch (err) {
    return NextResponse.json({
      success: false,
      dbConnected: false,
      dbError: err.message,
      orders: [],
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    await connectDB();

    const orderNumber = body.id || `ORD-${Math.floor(10000 + Math.random() * 90000)}`;
    const total = Number(body.total) || 0;

    const created = await Order.create({
      orderNumber,
      customerName: body.customerName,
      customerEmail: body.customerEmail?.toLowerCase()?.trim(),
      customerPhone: body.customerPhone || '',
      date: body.date || new Date().toISOString().split('T')[0],
      placedAt: body.placedAt || '',
      status: body.status || 'Processing',
      deliveryMethod: body.deliveryMethod || 'Standard Courier (3–5 Days)',
      paymentMethod: body.paymentMethod,
      couponCode: body.couponCode || null,
      subtotal: Number(body.subtotal) || 0,
      shipping: Number(body.shipping) || 0,
      discount: Number(body.discount) || 0,
      total,
      shippingAddress: body.shippingAddress,
      billingAddress: body.billingAddress || body.shippingAddress,
      addressDetails: body.addressDetails || {},
      items: body.items || [],
    });

    // 1. Decrement product inventory in MongoDB
    if (Array.isArray(body.items)) {
      for (const item of body.items) {
        const qty = Math.abs(Number(item.quantity) || 1);
        const query = mongoose.Types.ObjectId.isValid(item.productId)
          ? { _id: item.productId }
          : { slug: item.slug };
        const prod = await Product.findOne(query);
        if (prod) {
          prod.stock = Math.max(0, (prod.stock || 0) - qty);
          await prod.save();
        }
      }
    }

    // 2. Increment coupon usageCount in MongoDB
    if (body.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: body.couponCode.toUpperCase() },
        { $inc: { usageCount: 1 } }
      );
    }

    // 3. Upsert Customer record in MongoDB with cumulative spend, order count & address
    if (body.customerEmail) {
      const normalizedEmail = body.customerEmail.toLowerCase().trim();
      const existingCustomer = await Customer.findOne({ email: normalizedEmail });
      const cityCountry = body.addressDetails?.city
        ? `${body.addressDetails.city}, ${body.addressDetails.country || 'India'}`
        : 'India';

      if (existingCustomer) {
        const nextSpent = (existingCustomer.totalSpent || 0) + total;
        const nextOrders = (existingCustomer.ordersCount || 0) + 1;
        const nextTier =
          nextSpent >= 100000
            ? 'VIP Noir'
            : nextSpent >= 40000
            ? 'Gold Atelier'
            : existingCustomer.tier || 'Member';

        existingCustomer.name = body.customerName || existingCustomer.name;
        existingCustomer.phone = body.customerPhone || existingCustomer.phone;
        existingCustomer.address = body.shippingAddress || existingCustomer.address;
        existingCustomer.location = cityCountry;
        existingCustomer.ordersCount = nextOrders;
        existingCustomer.totalSpent = nextSpent;
        existingCustomer.tier = nextTier;
        await existingCustomer.save();
      } else {
        const initialTier =
          total >= 100000 ? 'VIP Noir' : total >= 40000 ? 'Gold Atelier' : 'Member';
        await Customer.create({
          name: body.customerName,
          email: normalizedEmail,
          phone: body.customerPhone || '',
          address: body.shippingAddress || '',
          location: cityCountry,
          tier: initialTier,
          ordersCount: 1,
          totalSpent: total,
          joinedDate: new Date().toISOString().split('T')[0],
          status: 'Active',
        });
      }
    }

    return NextResponse.json(
      { success: true, dbConnected: true, order: created.toJSON() },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
