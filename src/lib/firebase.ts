import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, browserPopupRedirectResolver } from 'firebase/auth';
import { initializeFirestore, getFirestore, setLogLevel } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

try {
  setLogLevel('error');
} catch {}

const fullConfig = {
  apiKey: (firebaseConfig as any).apiKey || "AIzaSyD-DummyKeyForMestreImobiliarioFallback12345",
  authDomain: (firebaseConfig as any).authDomain || `${firebaseConfig.projectId || 'mestre-imobiliario-5071c'}.firebaseapp.com`,
  projectId: firebaseConfig.projectId || "mestre-imobiliario-5071c",
  storageBucket: (firebaseConfig as any).storageBucket || `${firebaseConfig.projectId || 'mestre-imobiliario-5071c'}.firebasestorage.app`,
  messagingSenderId: (firebaseConfig as any).messagingSenderId || "1234567890",
  appId: (firebaseConfig as any).appId || "1:1234567890:web:abcdef"
};

const app = getApps().length ? getApp() : initializeApp(fullConfig);

let firestoreDb;
try {
  firestoreDb = initializeFirestore(app, {
    ignoreUndefinedProperties: true
  }, (firebaseConfig as any).databaseId || '(default)');
} catch {
  firestoreDb = getFirestore(app, (firebaseConfig as any).databaseId || '(default)');
}

export const db = firestoreDb;

let authInstance: any;
try {
  authInstance = getAuth(app);
} catch (e) {
  console.warn('Firebase Auth init fallback:', e);
  authInstance = {
    currentUser: null,
    onAuthStateChanged: (cb: any) => { cb(null); return () => {}; },
    signInWithPopup: async () => { throw new Error('Autenticação indisponível sem API Key.'); },
    signOut: async () => {}
  };
}

export const auth = authInstance;

let storageInstance;
try {
  storageInstance = getStorage(app);
} catch (e) {
  console.warn('Storage init fallback error:', e);
  storageInstance = getStorage(app);
}
export const storage = storageInstance;
export const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  try {
    return await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
  } catch (err: any) {
    if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
      console.info('Google sign-in popup closed by user.');
      return null;
    }
    console.warn('Google sign-in error:', err);
    throw err;
  }
};

export const logout = () => signOut(auth);

/**
 * Deep sanitizes an object for Firestore by removing undefined properties and handling arrays/objects safely.
 */
export function sanitizeForFirestore(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date || obj instanceof Uint8Array) return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeForFirestore(item)).filter(item => item !== undefined);
  }
  const cleaned: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (val !== undefined) {
      cleaned[key] = sanitizeForFirestore(val);
    }
  }
  return cleaned;
}

export default app;
