import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { ScannedWorksheet } from '../types';
import { logFirestoreError, OperationType } from './studentStatsSync';

const LEGACY_WORKSHEETS_KEY = 'hoctot4_worksheets_v1';
const MAX_MIRROR_WORKSHEETS = 35;

function getUserWorksheetsStorageKey(uid: string): string {
  return `hoctot4_worksheets_${uid}`;
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function toCompactCloudWorksheet(ws: ScannedWorksheet): ScannedWorksheet {
  const { imageThumbnail: _thumb, ...rest } = ws;
  return stripUndefinedDeep(rest);
}

function buildCompactMirrorList(worksheets: ScannedWorksheet[]): ScannedWorksheet[] {
  const capped = worksheets.slice(0, MAX_MIRROR_WORKSHEETS).map(toCompactCloudWorksheet);
  // Ensure JSON payload stays comfortably below Firestore's 1MB document limit
  while (capped.length > 1 && JSON.stringify(capped).length > 550_000) {
    capped.pop();
  }
  return capped;
}

export function loadLocalWorksheetsForUser(uid?: string): ScannedWorksheet[] {
  const items: ScannedWorksheet[] = [];
  if (uid) {
    try {
      const rawUser = localStorage.getItem(getUserWorksheetsStorageKey(uid));
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        if (Array.isArray(parsed)) items.push(...parsed);
      }
    } catch {
      // ignore corrupted cache
    }
  }
  try {
    const rawLegacy = localStorage.getItem(LEGACY_WORKSHEETS_KEY);
    if (rawLegacy) {
      const parsed = JSON.parse(rawLegacy);
      if (Array.isArray(parsed)) items.push(...parsed);
    }
  } catch {
    // ignore corrupted cache
  }
  return mergeWorksheetLists(items, []);
}

export function saveLocalWorksheetsForUser(uid: string | undefined, worksheets: ScannedWorksheet[]): void {
  const serialized = JSON.stringify(worksheets);
  try {
    if (uid) {
      localStorage.setItem(getUserWorksheetsStorageKey(uid), serialized);
    }
    localStorage.setItem(LEGACY_WORKSHEETS_KEY, serialized);
  } catch {
    // If localStorage quota is tight due to thumbnails, persist without thumbnails
    try {
      const compact = JSON.stringify(worksheets.map(toCompactCloudWorksheet));
      if (uid) {
        localStorage.setItem(getUserWorksheetsStorageKey(uid), compact);
      }
      localStorage.setItem(LEGACY_WORKSHEETS_KEY, compact);
    } catch {
      // ignore
    }
  }
}

export function mergeWorksheetLists(
  primary: ScannedWorksheet[],
  secondary: ScannedWorksheet[]
): ScannedWorksheet[] {
  const map = new Map<string, ScannedWorksheet>();

  const upsert = (ws: ScannedWorksheet) => {
    if (!ws || typeof ws.id !== 'string' || !ws.id) return;
    const existing = map.get(ws.id);
    if (!existing) {
      map.set(ws.id, ws);
      return;
    }
    map.set(ws.id, {
      ...existing,
      ...ws,
      imageThumbnail: ws.imageThumbnail || existing.imageThumbnail,
      questions:
        Array.isArray(ws.questions) && ws.questions.length > 0 ? ws.questions : existing.questions,
    });
  };

  for (const ws of secondary) upsert(ws);
  for (const ws of primary) upsert(ws);

  return Array.from(map.values()).sort((a, b) =>
    (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}

/**
 * Loads worksheets from Firestore (`tutoring_worksheets` collection and `users/{uid}.tutoringWorksheets`),
 * merges with any local worksheets on this device, and pushes local-only worksheets up to Firestore
 * so every device signed into the same account stays synchronized.
 */
export async function loadAndSyncUserWorksheets(
  uid: string,
  userDocMirror?: ScannedWorksheet[]
): Promise<ScannedWorksheet[]> {
  if (!uid) return [];

  const localList = loadLocalWorksheetsForUser(uid);
  let mirrorList: ScannedWorksheet[] = Array.isArray(userDocMirror) ? userDocMirror : [];

  // If caller didn't pass fresh userDocMirror (e.g. manual refresh), read users/{uid}
  if (!userDocMirror) {
    try {
      const userSnap = await getDoc(doc(db, 'users', uid));
      if (userSnap.exists()) {
        const data = userSnap.data() as { tutoringWorksheets?: ScannedWorksheet[] };
        if (Array.isArray(data.tutoringWorksheets)) {
          mirrorList = data.tutoringWorksheets;
        }
      }
    } catch {
      // ignore if user doc unavailable
    }
  }

  let collectionList: ScannedWorksheet[] = [];
  let collectionReadable = true;
  try {
    const q = query(
      collection(db, 'tutoring_worksheets'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    snap.forEach((d) => {
      const data = d.data() as ScannedWorksheet & { userId?: string };
      if (data && Array.isArray(data.questions)) {
        collectionList.push({
          ...data,
          id: data.id || d.id,
        });
      }
    });
  } catch {
    collectionReadable = false;
  }

  const cloudMerged = mergeWorksheetLists(collectionList, mirrorList);
  const fullMerged = mergeWorksheetLists(cloudMerged, localList);

  saveLocalWorksheetsForUser(uid, fullMerged);

  // Backfill any local-only worksheets (e.g. scanned before cloud sync existed) to Firestore
  const cloudIds = new Set(cloudMerged.map((w) => w.id));
  const missingInCloud = fullMerged.filter((w) => !cloudIds.has(w.id));
  const missingInCollection = collectionReadable
    ? fullMerged.filter((w) => !collectionList.some((c) => c.id === w.id))
    : [];

  if (missingInCloud.length > 0 || missingInCollection.length > 0) {
    void (async () => {
      if (collectionReadable) {
        for (const ws of missingInCollection.slice(0, 15)) {
          try {
            await setDoc(
              doc(db, 'tutoring_worksheets', ws.id),
              stripUndefinedDeep({
                ...ws,
                userId: uid,
                updatedAt: new Date().toISOString(),
              }),
              { merge: true }
            );
          } catch {
            break;
          }
        }
      }
      if (missingInCloud.length > 0) {
        try {
          await updateDoc(doc(db, 'users', uid), {
            tutoringWorksheets: buildCompactMirrorList(fullMerged),
          });
        } catch {
          // ignore if user doc doesn't exist yet
        }
      }
    })();
  }

  return fullMerged;
}

export async function syncSaveWorksheetToCloud(
  uid: string,
  ws: ScannedWorksheet,
  allWorksheets: ScannedWorksheet[]
): Promise<{ ok: boolean }> {
  if (!uid) return { ok: false };
  let anySucceeded = false;

  try {
    await setDoc(
      doc(db, 'tutoring_worksheets', ws.id),
      stripUndefinedDeep({
        ...ws,
        userId: uid,
        updatedAt: new Date().toISOString(),
      }),
      { merge: true }
    );
    anySucceeded = true;
  } catch {
    // Personal Firebase projects may not have tutoring_worksheets rule yet; fallback below handles sync
  }

  try {
    await updateDoc(doc(db, 'users', uid), {
      tutoringWorksheets: buildCompactMirrorList(allWorksheets),
    });
    anySucceeded = true;
  } catch (err) {
    if (!anySucceeded) {
      logFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }

  return { ok: anySucceeded };
}

export async function syncRenameWorksheetToCloud(
  uid: string,
  id: string,
  newTitle: string,
  allWorksheets: ScannedWorksheet[]
): Promise<{ ok: boolean }> {
  if (!uid) return { ok: false };
  let anySucceeded = false;

  try {
    await updateDoc(doc(db, 'tutoring_worksheets', id), {
      title: newTitle,
      updatedAt: new Date().toISOString(),
    });
    anySucceeded = true;
  } catch {
    // ignore if doc wasn't in collection
  }

  try {
    await updateDoc(doc(db, 'users', uid), {
      tutoringWorksheets: buildCompactMirrorList(allWorksheets),
    });
    anySucceeded = true;
  } catch (err) {
    if (!anySucceeded) {
      logFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }

  return { ok: anySucceeded };
}

export async function syncDeleteWorksheetFromCloud(
  uid: string,
  id: string,
  remainingWorksheets: ScannedWorksheet[]
): Promise<{ ok: boolean }> {
  if (!uid) return { ok: false };
  let anySucceeded = false;

  try {
    await deleteDoc(doc(db, 'tutoring_worksheets', id));
    anySucceeded = true;
  } catch {
    // ignore if doc wasn't in collection
  }

  try {
    await updateDoc(doc(db, 'users', uid), {
      tutoringWorksheets: buildCompactMirrorList(remainingWorksheets),
    });
    anySucceeded = true;
  } catch (err) {
    if (!anySucceeded) {
      logFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }

  return { ok: anySucceeded };
}

export async function syncAllWorksheetsToCloud(
  uid: string,
  allWorksheets: ScannedWorksheet[]
): Promise<{ ok: boolean }> {
  if (!uid) return { ok: false };
  let anySucceeded = false;

  for (const ws of allWorksheets.slice(0, 20)) {
    try {
      await setDoc(
        doc(db, 'tutoring_worksheets', ws.id),
        stripUndefinedDeep({
          ...ws,
          userId: uid,
          updatedAt: new Date().toISOString(),
        }),
        { merge: true }
      );
      anySucceeded = true;
    } catch {
      break;
    }
  }

  try {
    await updateDoc(doc(db, 'users', uid), {
      tutoringWorksheets: buildCompactMirrorList(allWorksheets),
    });
    anySucceeded = true;
  } catch (err) {
    if (!anySucceeded) {
      logFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  }

  return { ok: anySucceeded };
}
