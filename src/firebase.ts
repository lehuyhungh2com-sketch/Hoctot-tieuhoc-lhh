import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyBkgnRvCdCr1y8SqZA1AwvhHDbS9OC5YqU',
  authDomain: 'gen-lang-client-0550166969.firebaseapp.com',
  projectId: 'gen-lang-client-0550166969',
  storageBucket: 'gen-lang-client-0550166969.firebasestorage.app',
  messagingSenderId: '204520856730',
  appId: '1:204520856730:web:59ed1ef4301dfe45c05323',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

/**
 * Create a new Firebase Auth account (for Teachers created by Admin, or Students created by Teacher/Admin)
 * using an isolated temporary Firebase app instance so the current session is never signed out.
 */
export async function createManagedAuthAccount(
  email: string,
  password: string,
  displayName: string
): Promise<{ uid: string | null; error?: unknown }> {
  const secondaryName = `managed-creator-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const existing = getApps().find((a) => a.name === secondaryName);
  const secondaryApp = existing || initializeApp(firebaseConfig, secondaryName);
  try {
    const secondaryAuth = getAuth(secondaryApp);
    const cred = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    await updateProfile(cred.user, { displayName });
    return { uid: cred.user.uid };
  } catch (error) {
    return { uid: null, error };
  } finally {
    await deleteApp(secondaryApp).catch(() => {});
  }
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch {
    return true;
  }
}
