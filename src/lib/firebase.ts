import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, browserPopupRedirectResolver } from 'firebase/auth';
import { initializeFirestore, getFirestore, setLogLevel, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

try {
  setLogLevel('error');
} catch {}

const fullConfig = {
  apiKey: (firebaseConfig as any).apiKey,
  authDomain: (firebaseConfig as any).authDomain || `${firebaseConfig.projectId}.firebaseapp.com`,
  projectId: firebaseConfig.projectId,
  storageBucket: (firebaseConfig as any).storageBucket || `${firebaseConfig.projectId}.firebasestorage.app`,
  messagingSenderId: (firebaseConfig as any).messagingSenderId,
  appId: (firebaseConfig as any).appId
};

const app = getApps().length ? getApp() : initializeApp(fullConfig);

// CRITICAL: firebase-applet-config.json provides `firestoreDatabaseId` (not `databaseId`)
const resolvedDatabaseId =
  (firebaseConfig as any).firestoreDatabaseId ||
  (firebaseConfig as any).databaseId ||
  '(default)';

let firestoreDb;
try {
  firestoreDb = initializeFirestore(
    app,
    {
      ignoreUndefinedProperties: true
    },
    resolvedDatabaseId
  );
} catch {
  firestoreDb = getFirestore(app, resolvedDatabaseId);
}

export const db = firestoreDb;
export const activeFirestoreDatabaseId = resolvedDatabaseId;
export const activeFirebaseProjectId = firebaseConfig.projectId;
export const activeStorageBucket = fullConfig.storageBucket;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let authInstance: any;
try {
  authInstance = getAuth(app);
} catch (e) {
  console.warn('Firebase Auth init fallback:', e);
  authInstance = {
    currentUser: null,
    onAuthStateChanged: (cb: any) => { cb(null); return () => {}; },
    signInWithPopup: async () => { throw new Error('Autenticação indisponível.'); },
    signOut: async () => {}
  };
}

export const auth = authInstance;

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider: any) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection validation
async function testConnection() {
  if (typeof window === 'undefined') return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration (Firestore client is offline).');
    }
  }
}
testConnection();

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
