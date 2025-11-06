import admin from 'firebase-admin';

const initializeFirebase = (): void => {
  try {
    // Check if Firebase is already initialized
    if (admin.apps.length === 0) {
      // For development without Firebase, skip initialization
      if (process.env.NODE_ENV === 'development' && !process.env.FIREBASE_PROJECT_ID) {
        console.log('⚠️  Firebase Admin SDK not configured - Auth will be bypassed in dev mode');
        return;
      }

      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        }),
      });

      console.log('✅ Firebase Admin SDK initialized');
    }
  } catch (error) {
    console.error('❌ Firebase initialization error:', error);
  }
};

initializeFirebase();

export default admin;
