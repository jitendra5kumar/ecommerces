import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Customer from '@/models/Customer';
import { getSession } from '@/lib/session';

function isOwnerOrAdmin(session, idOrEmail) {
  if (!session) return false;
  if (session.role === 'admin') return true;
  const key = String(idOrEmail).toLowerCase();
  return session.uid === idOrEmail || String(session.email).toLowerCase() === key;
}

const FORBIDDEN = () =>
  NextResponse.json({ success: false, message: 'Not allowed.' }, { status: 403 });

function buildUserQuery(idOrEmail) {
  if (mongoose.Types.ObjectId.isValid(idOrEmail)) {
    return { _id: idOrEmail };
  }
  return { email: idOrEmail.toLowerCase() };
}

export async function GET(_request, { params }) {
  try {
    const resolved = await params;
    const session = await getSession(_request);
    if (!isOwnerOrAdmin(session, decodeURIComponent(resolved.id))) return FORBIDDEN();
    await connectDB();
    const doc = await User.findOne(buildUserQuery(resolved.id));
    if (!doc) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, dbConnected: true, user: doc.toJSON() });
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const resolved = await params;
    const session = await getSession(request);
    if (!isOwnerOrAdmin(session, decodeURIComponent(resolved.id))) return FORBIDDEN();
    const updates = await request.json();
    delete updates._id;
    delete updates.id;
    delete updates.passwordHash;
    delete updates.role; // users can never change their own role
    delete updates.email;

    await connectDB();
    const updated = await User.findOneAndUpdate(
      buildUserQuery(resolved.id),
      { $set: updates },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ success: false, message: 'User not found' }, { status: 404 });
    }

    if (updates.name || updates.phone) {
      await Customer.findOneAndUpdate(
        { email: updated.email },
        {
          $set: {
            ...(updates.name ? { name: updates.name } : {}),
            ...(updates.phone ? { phone: updates.phone } : {}),
          },
        }
      );
    }

    return NextResponse.json({
      success: true,
      dbConnected: true,
      user: updated.toJSON(),
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, dbConnected: false, message: err.message },
      { status: 500 }
    );
  }
}
