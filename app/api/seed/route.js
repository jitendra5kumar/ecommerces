import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Category from '@/models/Category';
import Product from '@/models/Product';
import Coupon from '@/models/Coupon';
import Order from '@/models/Order';
import Customer from '@/models/Customer';
import Setting from '@/models/Setting';
import {
  CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  DEFAULT_SETTINGS,
} from '@/constants/data';

export async function POST() {
  try {
    await connectDB();

    // 1. Seed Categories
    for (const cat of CATEGORIES) {
      const { id, ...catData } = cat;
      await Category.findOneAndUpdate(
        { slug: catData.slug },
        { $setOnInsert: catData },
        { upsert: true }
      );
    }

    // 2. Seed Products
    for (const prod of INITIAL_PRODUCTS) {
      const { id, ...prodData } = prod;
      await Product.findOneAndUpdate(
        { slug: prodData.slug },
        { $setOnInsert: prodData },
        { upsert: true }
      );
    }

    // 3. Seed Coupons
    for (const cpn of INITIAL_COUPONS) {
      const { id, ...cpnData } = cpn;
      await Coupon.findOneAndUpdate(
        { code: cpnData.code },
        { $setOnInsert: cpnData },
        { upsert: true }
      );
    }

    // 4. Seed Sample Orders
    for (const ord of INITIAL_ORDERS) {
      const { id, ...ordData } = ord;
      await Order.findOneAndUpdate(
        { orderNumber: id },
        { $setOnInsert: { orderNumber: id, ...ordData } },
        { upsert: true }
      );
    }

    // 5. Seed Customers
    for (const cust of INITIAL_CUSTOMERS) {
      const { id, ...custData } = cust;
      await Customer.findOneAndUpdate(
        { email: custData.email.toLowerCase() },
        { $setOnInsert: custData },
        { upsert: true }
      );
    }

    // 6. Ensure Global Settings Document
    const settingDoc = await Setting.findOneAndUpdate(
      { key: 'global' },
      { $setOnInsert: { key: 'global', ...DEFAULT_SETTINGS } },
      { upsert: true, new: true }
    );

    const [categories, products, coupons, orders, customers] = await Promise.all([
      Category.find({}).sort({ createdAt: 1 }),
      Product.find({}).sort({ createdAt: -1 }),
      Coupon.find({}).sort({ createdAt: -1 }),
      Order.find({}).sort({ createdAt: -1 }),
      Customer.find({}).sort({ totalSpent: -1 }),
    ]);

    return NextResponse.json({
      success: true,
      dbConnected: true,
      categories: categories.map((d) => d.toJSON()),
      products: products.map((d) => d.toJSON()),
      coupons: coupons.map((d) => d.toJSON()),
      orders: orders.map((d) => d.toJSON()),
      customers: customers.map((d) => d.toJSON()),
      settings: settingDoc.toJSON(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        dbConnected: false,
        message: err.message || 'Could not connect to MongoDB.',
      },
      { status: 500 }
    );
  }
}
