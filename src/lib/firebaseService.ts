import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  increment,
  arrayUnion,
  FirestoreError
} from 'firebase/firestore';
import {
  signInAnonymously,
  onAuthStateChanged,
  User,
  updateProfile
} from 'firebase/auth';
import { db, auth } from '../lib/firebase';
import { UserProfile, CosmicLog, StationReaction } from '../types';

export enum OperationType {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
}

function handleFirestoreError(error: unknown, operation: OperationType, path: string): void {
  const err = error as FirestoreError;
  console.error(`Firestore Error [${operation.toUpperCase()}] at '${path}':`, {
    code: err?.code,
    message: err?.message,
  });
}

// -------------------------------------------------------------
// Authentication & Profiles with Seamless Fallback
// -------------------------------------------------------------

const LOCAL_UID_KEY = 'cosmic_explorer_uid';
const LOCAL_NAME_KEY = 'cosmic_explorer_name';

export function getFallbackUserId(): string {
  let uid = localStorage.getItem(LOCAL_UID_KEY);
  if (!uid) {
    uid = 'stargazer_' + Math.random().toString(36).substring(2, 10) + Date.now().toString(36).slice(-4);
    localStorage.setItem(LOCAL_UID_KEY, uid);
  }
  return uid;
}

export function getFallbackUserName(): string {
  let name = localStorage.getItem(LOCAL_NAME_KEY);
  if (!name) {
    const uid = getFallbackUserId();
    name = `Stargazer-${uid.slice(-4).toUpperCase()}`;
    localStorage.setItem(LOCAL_NAME_KEY, name);
  }
  return name;
}

export function setFallbackUserName(name: string): void {
  localStorage.setItem(LOCAL_NAME_KEY, name);
}

export function listenToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function loginAnonymousUser(displayName?: string): Promise<{ uid: string; displayName: string }> {
  try {
    const cred = await signInAnonymously(auth);
    if (displayName && cred.user) {
      await updateProfile(cred.user, { displayName });
    }
    const finalName = displayName || cred.user.displayName || getFallbackUserName();
    await syncUserProfile(cred.user.uid, finalName, cred.user.photoURL || undefined);
    return { uid: cred.user.uid, displayName: finalName };
  } catch (error: any) {
    // If anonymous auth is disabled or restricted in Firebase Console, fallback smoothly to local guest identity
    const fallbackUid = getFallbackUserId();
    const finalName = displayName || getFallbackUserName();
    if (displayName) {
      setFallbackUserName(displayName);
    }
    await syncUserProfile(fallbackUid, finalName);
    return { uid: fallbackUid, displayName: finalName };
  }
}

export async function syncUserProfile(userId: string, customName?: string, photoURL?: string): Promise<void> {
  if (!userId) return;
  const userRef = doc(db, 'users', userId);
  try {
    const now = new Date().toISOString();
    const profileData: Record<string, any> = {
      userId,
      displayName: customName || `Stargazer-${userId.slice(-4).toUpperCase()}`,
      lastActiveAt: now,
      visitedStationIds: arrayUnion('big-bang')
    };

    if (photoURL) {
      profileData.photoURL = photoURL;
    }

    // Use setDoc with merge: true for safe upserts without undefined errors
    await setDoc(userRef, profileData, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

export async function recordVisitedStation(userId: string, stationId: string): Promise<void> {
  if (!userId || !stationId) return;
  const userRef = doc(db, 'users', userId);
  try {
    const now = new Date().toISOString();
    await setDoc(
      userRef,
      {
        userId,
        visitedStationIds: arrayUnion(stationId),
        lastActiveAt: now
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

export function subscribeToUserProfile(userId: string, callback: (profile: UserProfile | null) => void) {
  const userRef = doc(db, 'users', userId);
  return onSnapshot(
    userRef,
    (snap) => {
      if (snap.exists()) {
        callback(snap.data() as UserProfile);
      } else {
        callback(null);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.READ, `users/${userId}`);
      callback(null);
    }
  );
}

// -------------------------------------------------------------
// Cosmic Logs & Observations
// -------------------------------------------------------------

export async function addCosmicLog(
  userId: string,
  authorName: string,
  stationId: string,
  stationTitle: string,
  content: string,
  isPublic: boolean = true
): Promise<string | null> {
  try {
    const logsCol = collection(db, 'cosmicLogs');
    const newDocRef = doc(logsCol);
    const logData: CosmicLog = {
      id: newDocRef.id,
      userId,
      authorName: authorName || 'Explorer',
      stationId,
      stationTitle,
      content,
      isPublic,
      likesCount: 0,
      createdAt: new Date().toISOString()
    };
    await setDoc(newDocRef, logData);
    return newDocRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'cosmicLogs');
    return null;
  }
}

export async function deleteCosmicLog(logId: string): Promise<boolean> {
  try {
    await deleteDoc(doc(db, 'cosmicLogs', logId));
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cosmicLogs/${logId}`);
    return false;
  }
}

export async function likeCosmicLog(logId: string): Promise<void> {
  try {
    const logRef = doc(db, 'cosmicLogs', logId);
    await updateDoc(logRef, {
      likesCount: increment(1)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `cosmicLogs/${logId}`);
  }
}

export function subscribeToStationLogs(
  stationId: string,
  callback: (logs: CosmicLog[]) => void
) {
  const logsCol = collection(db, 'cosmicLogs');
  const q = query(
    logsCol,
    where('stationId', '==', stationId),
    where('isPublic', '==', true),
    limit(25)
  );

  return onSnapshot(
    q,
    (snap) => {
      const logs: CosmicLog[] = [];
      snap.forEach((docSnap) => {
        logs.push(docSnap.data() as CosmicLog);
      });
      // Sort client-side by date descending
      logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(logs);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, `cosmicLogs?stationId=${stationId}`);
      callback([]);
    }
  );
}

// -------------------------------------------------------------
// Station Resonance & Reactions
// -------------------------------------------------------------

export async function toggleStationReaction(stationId: string, userId: string): Promise<boolean> {
  const reactionDocId = `${stationId}_${userId}`;
  const reactionRef = doc(db, 'stationReactions', reactionDocId);
  try {
    const snap = await getDoc(reactionRef);
    if (snap.exists()) {
      await deleteDoc(reactionRef);
      return false; // un-resonated
    } else {
      const newReaction: StationReaction = {
        id: reactionDocId,
        stationId,
        userId,
        createdAt: new Date().toISOString()
      };
      await setDoc(reactionRef, newReaction);
      return true; // resonated
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `stationReactions/${reactionDocId}`);
    return false;
  }
}

export function subscribeToStationReactionsCount(
  stationId: string,
  callback: (count: number) => void
) {
  const col = collection(db, 'stationReactions');
  const q = query(col, where('stationId', '==', stationId));
  return onSnapshot(
    q,
    (snap) => {
      callback(snap.size);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, `stationReactions?stationId=${stationId}`);
      callback(0);
    }
  );
}

export function subscribeToUserReaction(
  stationId: string,
  userId: string,
  callback: (hasReacted: boolean) => void
) {
  if (!userId) {
    callback(false);
    return () => {};
  }
  const reactionDocId = `${stationId}_${userId}`;
  const reactionRef = doc(db, 'stationReactions', reactionDocId);
  return onSnapshot(
    reactionRef,
    (snap) => {
      callback(snap.exists());
    },
    (error) => {
      handleFirestoreError(error, OperationType.READ, `stationReactions/${reactionDocId}`);
      callback(false);
    }
  );
}
