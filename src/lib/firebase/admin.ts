import * as admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import path from 'path';
import fs from 'fs';

if (!admin.apps.length) {
  try {
    let credential: admin.credential.Credential;

    if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
      // ── Production (Vercel) ── env vars with inline key
      credential = admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      });
    } else {
      // ── Local dev ── load JSON file with absolute path
      const serviceAccountPath = path.resolve(
        process.cwd(),
        'culture-roof-top-firebase-adminsdk-fbsvc-fa98b0c201.json'
      );

      if (!fs.existsSync(serviceAccountPath)) {
        throw new Error(
          `Service account file not found at ${serviceAccountPath}. ` +
          `Set FIREBASE_PRIVATE_KEY and FIREBASE_CLIENT_EMAIL env vars instead.`
        );
      }

      const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
      credential = admin.credential.cert(serviceAccount);
    }

    admin.initializeApp({ credential });
  } catch (error) {
    console.error('Firebase admin initialization error:', error);
  }
}

// Connect to the named "default" database (without parentheses).
// The project's Firestore was created as a named database, not "(default)".
const adminApp = admin.apps[0]!;
const adminDb = getFirestore(adminApp, 'default');
const adminAuth = admin.auth();

export { adminDb, adminAuth };
