import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb, isFirebaseConfigured } from '@/config/firebase';
import type { UserProfile } from '@/types';

const DEMO_USER: UserProfile = {
  uid: 'demo-user',
  email: 'demo@journal.app',
  displayName: 'Demo User',
  photoURL: null,
  mlEnabled: false,
  createdAt: Date.now(),
};

let demoProfile = { ...DEMO_USER };
let demoLoggedIn = false;
const demoListeners = new Set<(user: User | null) => void>();

function notifyDemoListeners() {
  const user = demoLoggedIn ? ({ uid: demoProfile.uid } as User) : null;
  demoListeners.forEach((cb) => cb(user));
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!isFirebaseConfigured()) {
    return demoLoggedIn ? demoProfile : null;
  }

  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    email: data.email ?? null,
    displayName: data.displayName ?? null,
    photoURL: data.photoURL ?? null,
    mlEnabled: data.mlEnabled ?? false,
    createdAt: data.createdAt?.toMillis?.() ?? Date.now(),
  };
}

async function ensureUserProfile(user: User): Promise<UserProfile> {
  const db = getFirebaseDb();
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    const profile: Omit<UserProfile, 'createdAt'> & { createdAt: ReturnType<typeof serverTimestamp> } = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      mlEnabled: false,
      createdAt: serverTimestamp(),
    };
    await setDoc(ref, profile);
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      mlEnabled: false,
      createdAt: Date.now(),
    };
  }

  return {
    uid: user.uid,
    email: snap.data().email ?? user.email,
    displayName: snap.data().displayName ?? user.displayName,
    photoURL: snap.data().photoURL ?? user.photoURL,
    mlEnabled: snap.data().mlEnabled ?? false,
    createdAt: snap.data().createdAt?.toMillis?.() ?? Date.now(),
  };
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<UserProfile> {
  if (!isFirebaseConfigured()) {
    demoLoggedIn = true;
    demoProfile = { ...DEMO_USER, email, displayName, uid: 'demo-user' };
    notifyDemoListeners();
    return demoProfile;
  }

  const auth = getFirebaseAuth();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  return ensureUserProfile(cred.user);
}

export async function signInWithEmail(email: string, password: string): Promise<UserProfile> {
  if (!isFirebaseConfigured()) {
    demoLoggedIn = true;
    demoProfile = { ...DEMO_USER, email };
    notifyDemoListeners();
    return demoProfile;
  }

  const auth = getFirebaseAuth();
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return ensureUserProfile(cred.user);
}

export async function signOut(): Promise<void> {
  if (!isFirebaseConfigured()) {
    demoLoggedIn = false;
    notifyDemoListeners();
    return;
  }
  await firebaseSignOut(getFirebaseAuth());
}

export async function updateMlEnabled(uid: string, enabled: boolean): Promise<void> {
  if (!isFirebaseConfigured()) {
    demoProfile = { ...demoProfile, mlEnabled: enabled };
    return;
  }

  const db = getFirebaseDb();
  await setDoc(doc(db, 'users', uid), { mlEnabled: enabled }, { merge: true });
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured()) {
    callback(demoLoggedIn ? ({ uid: demoProfile.uid } as User) : null);
    demoListeners.add(callback);
    return () => demoListeners.delete(callback);
  }
  return onAuthStateChanged(getFirebaseAuth(), callback);
}

export function isDemoMode(): boolean {
  return !isFirebaseConfigured();
}
