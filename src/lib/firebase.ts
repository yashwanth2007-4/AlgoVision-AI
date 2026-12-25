import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { Language } from '../types/visualizer';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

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
void testConnection();

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  preferredLanguage: Language;
}

export interface SavedTraceRecord {
  id: string;
  ownerId: string;
  title: string;
  language: Language | 'other';
  detectedLanguageLabel: string;
  algorithmName: string;
  code: string;
  timeComplexity: string;
  spaceComplexity: string;
  overallExplanation: string;
  createdAtMs: number;
}

const VALID_LANGS: Set<Language> = new Set(['python', 'c', 'cpp', 'java', 'javascript']);

export async function ensureFreshVerifiedToken(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims.email_verified === true) {
      return true;
    }
    await user.getIdToken(true);
    const refreshed = await user.getIdTokenResult();
    return refreshed.claims.email_verified === true;
  } catch {
    return false;
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfileRecord | null> {
  const path = `users/${uid}/private/profile`;
  try {
    if (auth.currentUser?.uid === uid && auth.currentUser.emailVerified) {
      await ensureFreshVerifiedToken(auth.currentUser);
    }
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'profile'));
    if (!snap.exists()) return null;
    const data = snap.data();
    const pref = VALID_LANGS.has(data.preferredLanguage)
      ? (data.preferredLanguage as Language)
      : 'python';
    return {
      uid: String(data.uid ?? uid),
      displayName: String(data.displayName ?? 'User'),
      email: String(data.email ?? ''),
      preferredLanguage: pref,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertUserProfile(params: {
  uid: string;
  displayName: string;
  email: string;
  preferredLanguage: Language;
}): Promise<void> {
  const safeName = params.displayName.trim().slice(0, 100) || 'AlgoVision User';
  const safeEmail = params.email.trim().slice(0, 254);
  const safeLang: Language = VALID_LANGS.has(params.preferredLanguage)
    ? params.preferredLanguage
    : 'python';
  const path = `users/${params.uid}/private/profile`;
  const ref = doc(db, 'users', params.uid, 'private', 'profile');

  try {
    await ensureFreshVerifiedToken(auth.currentUser);
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid: params.uid,
        displayName: safeName,
        email: safeEmail,
        preferredLanguage: safeLang,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        displayName: safeName,
        preferredLanguage: safeLang,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listSavedTraces(uid: string): Promise<SavedTraceRecord[]> {
  const path = `users/${uid}/savedTraces`;
  try {
    await ensureFreshVerifiedToken(auth.currentUser);
    const q = query(
      collection(db, 'users', uid, 'savedTraces'),
      where('ownerId', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.createdAt;
        const createdAtMs =
          ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now();
        return {
          id: d.id,
          ownerId: String(data.ownerId ?? uid),
          title: String(data.title ?? 'Saved Snippet'),
          language: (['python', 'c', 'cpp', 'java', 'javascript', 'other'].includes(data.language)
            ? data.language
            : 'other') as Language | 'other',
          detectedLanguageLabel: String(data.detectedLanguageLabel ?? 'Code'),
          algorithmName: String(data.algorithmName ?? 'Algorithm'),
          code: String(data.code ?? ''),
          timeComplexity: String(data.timeComplexity ?? 'O(?)'),
          spaceComplexity: String(data.spaceComplexity ?? 'O(?)'),
          overallExplanation: String(data.overallExplanation ?? ''),
          createdAtMs,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveTraceToLibrary(params: {
  uid: string;
  title: string;
  language: Language | 'other';
  detectedLanguageLabel: string;
  algorithmName: string;
  code: string;
  timeComplexity: string;
  spaceComplexity: string;
  overallExplanation: string;
}): Promise<string> {
  const path = `users/${params.uid}/savedTraces`;
  const allowedLangs = new Set(['python', 'c', 'cpp', 'java', 'javascript', 'other']);
  const safeLang = allowedLangs.has(params.language) ? params.language : 'other';

  try {
    await ensureFreshVerifiedToken(auth.currentUser);
    const docRef = await addDoc(collection(db, 'users', params.uid, 'savedTraces'), {
      ownerId: params.uid,
      title: params.title.trim().slice(0, 140) || 'Saved Algorithm',
      language: safeLang,
      detectedLanguageLabel: params.detectedLanguageLabel.trim().slice(0, 40) || 'Code',
      algorithmName: params.algorithmName.trim().slice(0, 140) || 'Algorithm',
      code: params.code.slice(0, 15000),
      timeComplexity: params.timeComplexity.slice(0, 64) || 'O(?)',
      spaceComplexity: params.spaceComplexity.slice(0, 64) || 'O(?)',
      overallExplanation: params.overallExplanation.slice(0, 2000),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSavedTrace(uid: string, traceId: string): Promise<void> {
  const path = `users/${uid}/savedTraces/${traceId}`;
  try {
    await ensureFreshVerifiedToken(auth.currentUser);
    await deleteDoc(doc(db, 'users', uid, 'savedTraces', traceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
