import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { getAuth } from 'firebase-admin/auth';
import { getApps } from 'firebase-admin/app';

// Verify the request comes from an admin user
async function verifyAdmin(req: Request): Promise<boolean> {
  try {
    const authHeader = req.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) return false;
    const token = authHeader.split('Bearer ')[1];
    const app = getApps()[0];
    const decoded = await getAuth(app).verifyIdToken(token);
    
    // Check admin claim or email whitelist
    const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim()).filter(Boolean);
    if (decoded.admin === true) return true;
    if (adminEmails.length > 0 && decoded.email && adminEmails.includes(decoded.email)) return true;
    
    // Fallback: check Firestore admin flag
    const userDoc = await adminDb.collection('users').doc(decoded.uid).get();
    if (userDoc.exists && userDoc.data()?.role === 'admin') return true;

    return false;
  } catch (err) {
    console.error('Admin verification failed:', err);
    return false;
  }
}

// DELETE — Delete a document from any collection
export async function DELETE(req: Request) {
  const isAdmin = await verifyAdmin(req);
  if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  try {
    const { collection, id } = await req.json();
    if (!collection || !id) return NextResponse.json({ error: 'Missing collection or id' }, { status: 400 });

    const allowedCollections = ['events', 'menu', 'gallery', 'bookings', 'table_bookings', 'inquiries'];
    if (!allowedCollections.includes(collection)) {
      return NextResponse.json({ error: 'Invalid collection' }, { status: 400 });
    }

    await adminDb.collection(collection).doc(id).delete();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Admin delete error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST — Add a new document
export async function POST(req: Request) {
  const isAdmin = await verifyAdmin(req);
  if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  try {
    const { collection: col, data } = await req.json();
    if (!col || !data) return NextResponse.json({ error: 'Missing collection or data' }, { status: 400 });

    const allowedCollections = ['events', 'menu', 'gallery'];
    if (!allowedCollections.includes(col)) {
      return NextResponse.json({ error: 'Invalid collection' }, { status: 400 });
    }

    const docRef = await adminDb.collection(col).add(data);
    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error: any) {
    console.error('Admin add error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT — Update a document
export async function PUT(req: Request) {
  const isAdmin = await verifyAdmin(req);
  if (!isAdmin) return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });

  try {
    const { collection: col, id, data } = await req.json();
    if (!col || !id || !data) return NextResponse.json({ error: 'Missing collection, id, or data' }, { status: 400 });

    const allowedCollections = ['events', 'menu', 'gallery'];
    if (!allowedCollections.includes(col)) {
      return NextResponse.json({ error: 'Invalid collection' }, { status: 400 });
    }

    await adminDb.collection(col).doc(id).update(data);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Admin update error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
