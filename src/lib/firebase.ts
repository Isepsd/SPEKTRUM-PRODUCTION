import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const signIn = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);

// Critical: Connection Test
export async function testConnection() {
  try {
    console.log("Testing Firestore connection...");
    await getDocFromServer(doc(db, 'settings', 'hero'));
    console.log("Firestore connected successfully.");
    
    // Test Storage connection if possible
    console.log("Storage bucket:", storage.app.options.storageBucket);
    if (!storage.app.options.storageBucket) {
      console.error("Storage bucket is MISSING in config!");
    }
  } catch (error) {
    console.error("Connection test failed:", error);
  }
}
// export const testConnection = async () => { ... }
// Removing top-level call to prevent startup hang
// testConnection();

// Standard Error Handler per Firebase instructions
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  const message = `Firestore ${operationType} failed at ${path}: ${errInfo.error}`;
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  alert(message);
  throw new Error(JSON.stringify(errInfo));
}
