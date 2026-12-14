import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Setting from '@/models/Setting';
import { DEFAULT_SETTINGS } from '@/constants/data';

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
    return NextResponse.json({
      success: false,
      dbConnected: false,
      dbError: err.message,
      settings: DEFAULT_SETTINGS,
    });
  }
}

export async function PUT(request) {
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

    return NextResponse.json({
      success: true,
      dbConnected: true,
      settings: doc.toJSON(),
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
