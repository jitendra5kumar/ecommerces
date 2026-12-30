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
  DEFAULT_SETTINGS,
} from '@/constants/data';
import { fail, requireAdmin, serverError } from '@/lib/http';
import { refreshCatalog } from '@/lib/catalog';

export async function POST(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    await connectDB();

    // Demo goods must never mix with a real catalogue.
    if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_SEED !== 'true') {
      return fail(403, 'Demo data is switched off on the live store.');
    }
    if (await Product.exists({})) {
      return fail(409, 'The catalogue already has products, so demo data was not added.');
    }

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
        { $setOnInsert: { ...prodData, name: `[Demo] ${prodData.name}` } },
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

    // 4. Ensure Global Settings Document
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

    refreshCatalog();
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
    return serverError(err);
  }
}
