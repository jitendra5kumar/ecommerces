import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Customer from '@/models/Customer';
import { getSession } from '@/lib/session';
import { fail, serverError, text } from '@/lib/http';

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
    return serverError(err);
  }
}

export async function PUT(request, { params }) {
  try {
    const resolved = await params;
    const session = await getSession(request);
    if (!isOwnerOrAdmin(session, decodeURIComponent(resolved.id))) return FORBIDDEN();
    const body = await request.json();
    // Only these fields are the customer's to change; role, tier and password are not.
    const updates = {};
    if (body.name !== undefined) updates.name = text(body.name, 120);
    if (body.phone !== undefined) updates.phone = text(body.phone, 30);
    if (Array.isArray(body.wishlist)) {
      updates.wishlist = body.wishlist.slice(0, 200).map((v) => text(v, 40));
    }
    if (Array.isArray(body.addresses)) updates.addresses = body.addresses.slice(0, 20);
    if (updates.name === '') return fail(400, 'Please enter your name.');

    await connectDB();
    const updated = await User.findOneAndUpdate(
      buildUserQuery(resolved.id),
      { $set: updates },
      { new: true, runValidators: true }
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
    return serverError(err);
  }
}
