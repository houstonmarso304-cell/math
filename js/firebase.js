import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const FIREBASE_PROJECT_ID = firebaseConfig.projectId;

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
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

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  testConnection();
}

export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

function toInternalAuthIdentifier(username) {
  return `${username.trim().toLowerCase()}@users.arcadevault.local`;
}

export async function fetchUserProfile(uid) {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function signUpWithUsername(usernameRaw, password) {
  const username = usernameRaw.trim();
  if (!USERNAME_REGEX.test(username)) {
    throw new Error('Username must be 3 to 20 characters using letters, numbers, or underscores.');
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const usernameLower = username.toLowerCase();
  const internalEmail = toInternalAuthIdentifier(username);

  let cred;
  try {
    cred = await createUserWithEmailAndPassword(auth, internalEmail, password);
  } catch (error) {
    const code = error && typeof error === 'object' ? error.code : '';
    if (code === 'auth/email-already-in-use') {
      throw new Error('That username is already taken. Try signing in or picking another.');
    }
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        `Username/password sign-in needs Email/Password enabled once in Firebase Console (Project ${FIREBASE_PROJECT_ID} -> Authentication -> Sign-in method).`
      );
    }
    if (code === 'auth/weak-password') {
      throw new Error('Password must be at least 6 characters long.');
    }
    throw new Error('Could not create account. Please try again.');
  }

  const uid = cred.user.uid;
  const batch = writeBatch(db);
  batch.set(doc(db, 'usernames', usernameLower), {
    uid,
    username,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'users', uid), {
    uid,
    username,
    usernameLower,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }

  return { uid, username, usernameLower };
}

export async function signInWithUsername(usernameRaw, password) {
  const username = usernameRaw.trim();
  if (!USERNAME_REGEX.test(username)) {
    throw new Error('Enter a valid username (3 to 20 letters, numbers, or underscores).');
  }
  if (!password) {
    throw new Error('Enter your password.');
  }

  const internalEmail = toInternalAuthIdentifier(username);
  let cred;
  try {
    cred = await signInWithEmailAndPassword(auth, internalEmail, password);
  } catch (error) {
    const code = error && typeof error === 'object' ? error.code : '';
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        `Username/password sign-in needs Email/Password enabled once in Firebase Console (Project ${FIREBASE_PROJECT_ID} -> Authentication -> Sign-in method).`
      );
    }
    throw new Error('Incorrect username or password.');
  }

  const uid = cred.user.uid;
  const profile = await fetchUserProfile(uid);
  if (profile) return profile;

  // Backfill profile if auth user existed without Firestore doc
  const usernameLower = username.toLowerCase();
  const batch = writeBatch(db);
  batch.set(doc(db, 'usernames', usernameLower), {
    uid,
    username,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, 'users', uid), {
    uid,
    username,
    usernameLower,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
  return { uid, username, usernameLower };
}

export async function signOutAccount() {
  await signOut(auth);
}

export function subscribeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}
