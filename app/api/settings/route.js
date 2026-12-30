import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Setting from '@/models/Setting';
import { DEFAULT_SETTINGS } from '@/constants/data';
import { requireAdmin, serverError } from '@/lib/http';
import { refreshCatalog } from '@/lib/catalog';

export async function GET() {
  try {
    await connectDB();
    let doc = await Setting.findOne({ key: 'global' });
    if (!doc) {
      doc = await Setting.create({ key: 'global', ...DEFAULT_SETTINGS });
    }
    return NextResponse.json({
      success: true,
      dbConnected: true,
      settings: doc.toJSON(),
    });
  } catch (err) {
    return serverError(err);
  }
}

export async function PUT(request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const updates = await request.json();
    delete updates._id;
    delete updates.id;
    delete updates.key;

    await connectDB();
    const doc = await Setting.findOneAndUpdate(
      { key: 'global' },
      { $set: { ...updates, key: 'global' } },
      { upsert: true, new: true }
    );

    refreshCatalog();
    return NextResponse.json({
      success: true,
      dbConnected: true,
      settings: doc.toJSON(),
    });
  } catch (err) {
    return serverError(err);
  }
}
