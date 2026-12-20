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
import { auth, db } from '../firebase';
import { ScannedWorksheet } from '../types';
import { logFirestoreError, OperationType } from './studentStatsSync';

const LEGACY_WORKSHEETS_KEY = 'hoctot4_worksheets_v1';
const LEGACY_MIGRATED_KEY = 'hoctot4_worksheets_legacy_migrated_uid';
const MAX_MIRROR_WORKSHEETS = 30;

function getUserWorksheetsStorageKey(uid: string): string {
  return `hoctot4_worksheets_${uid}`;
}

function getUserDeletedStorageKey(uid: string): string {
  return `hoctot4_deleted_ws_${uid}`;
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
  // Keep compact mirror safely below Firestore's 1MB document limit alongside profile fields
  while (capped.length > 1 && JSON.stringify(capped).length > 320_000) {
    capped.pop();
  }
  return capped;
}

function loadDeletedIds(uid: string): string[] {
  try {
    const raw = localStorage.getItem(getUserDeletedStorageKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveDeletedIds(uid: string, ids: string[]): void {
  try {
    localStorage.setItem(getUserDeletedStorageKey(uid), JSON.stringify(ids.slice(0, 120)));
  } catch {
    // ignore storage errors
  }
}

function markDeletedLocally(uid: string, id: string): string[] {
  const current = loadDeletedIds(uid);
  const next = [id, ...current.filter((x) => x !== id)].slice(0, 120);
  saveDeletedIds(uid, next);
  return next;
}

function unmarkDeletedLocally(uid: string, id: string): string[] {
  const current = loadDeletedIds(uid);
  const next = current.filter((x) => x !== id);
  saveDeletedIds(uid, next);
  return next;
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

  // Only migrate legacy un-scoped key once to avoid leaking across different accounts on same browser
  try {
    const migratedUid = localStorage.getItem(LEGACY_MIGRATED_KEY);
    if (!migratedUid || migratedUid === uid) {
      const rawLegacy = localStorage.getItem(LEGACY_WORKSHEETS_KEY);
      if (rawLegacy) {
        const parsed = JSON.parse(rawLegacy);
        if (Array.isArray(parsed) && parsed.length > 0) {
          items.push(...parsed);
          if (uid) {
            localStorage.setItem(LEGACY_MIGRATED_KEY, uid);
            localStorage.removeItem(LEGACY_WORKSHEETS_KEY);
          }
        }
      }
    }
  } catch {
    // ignore
  }

  const deletedSet = uid ? new Set(loadDeletedIds(uid)) : new Set<string>();
  return mergeWorksheetLists(items, []).filter((w) => !deletedSet.has(w.id));
}

export function saveLocalWorksheetsForUser(uid: string | undefined, worksheets: ScannedWorksheet[]): void {
  if (!uid) return;
  const serialized = JSON.stringify(worksheets);
  try {
    localStorage.setItem(getUserWorksheetsStorageKey(uid), serialized);
  } catch {
    try {
      const compact = JSON.stringify(worksheets.map(toCompactCloudWorksheet));
      localStorage.setItem(getUserWorksheetsStorageKey(uid), compact);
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

async function getFirebaseIdToken(): Promise<string | null> {
  try {
    const user = auth.currentUser;
    if (!user) return null;
    return await user.getIdToken();
  } catch {
    return null;
  }
}

async function fetchServerWorksheets(token: string | null): Promise<{
  ok: boolean;
  worksheets: ScannedWorksheet[];
  deletedIds: string[];
}> {
  if (!token) return { ok: false, worksheets: [], deletedIds: [] };
  try {
    const res = await fetch('/api/worksheets', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return { ok: false, worksheets: [], deletedIds: [] };
    const data = (await res.json()) as {
      worksheets?: ScannedWorksheet[];
      deletedIds?: string[];
    };
    return {
      ok: true,
      worksheets: Array.isArray(data.worksheets) ? data.worksheets : [],
      deletedIds: Array.isArray(data.deletedIds) ? data.deletedIds : [],
    };
  } catch {
    return { ok: false, worksheets: [], deletedIds: [] };
  }
}

async function pushServerWorksheets(
  token: string | null,
  worksheets: ScannedWorksheet[]
): Promise<boolean> {
  if (!token || worksheets.length === 0) return false;
  try {
    const res = await fetch('/api/worksheets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ worksheets: worksheets.map(toCompactCloudWorksheet) }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function upsertUserMirror(uid: string, allWorksheets: ScannedWorksheet[]): Promise<boolean> {
  const payload = {
    tutoringWorksheets: buildCompactMirrorList(allWorksheets),
  };
  try {
    await updateDoc(doc(db, 'users', uid), payload);
    return true;
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (code === 'not-found' || (err instanceof Error && err.message.includes('No document to update'))) {
      try {
        await setDoc(doc(db, 'users', uid), payload, { merge: true });
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

/**
 * Loads worksheets from ALL 3 persistence layers:
 * 1) Authenticated App Server (`/api/worksheets`)
 * 2) Firestore `tutoring_worksheets` collection
 * 3) Firestore `users/{uid}.tutoringWorksheets`
 * Merges with local worksheets on this device and backfills missing items so all devices stay in sync.
 */
export async function loadAndSyncUserWorksheets(
  uid: string,
  userDocMirror?: ScannedWorksheet[]
): Promise<ScannedWorksheet[]> {
  if (!uid) return [];

  const localList = loadLocalWorksheetsForUser(uid);
  const localDeleted = loadDeletedIds(uid);
  const token = await getFirebaseIdToken();

  const [serverData, mirrorResult, collectionResult] = await Promise.all([
    fetchServerWorksheets(token),
    (async () => {
      if (Array.isArray(userDocMirror) && userDocMirror.length > 0) {
        return userDocMirror;
      }
      try {
        const userSnap = await getDoc(doc(db, 'users', uid));
        if (userSnap.exists()) {
          const data = userSnap.data() as { tutoringWorksheets?: ScannedWorksheet[] };
          if (Array.isArray(data.tutoringWorksheets)) {
            return data.tutoringWorksheets;
          }
        }
      } catch {
        // ignore if user doc unavailable
      }
      return [] as ScannedWorksheet[];
    })(),
    (async () => {
      try {
        const q = query(
          collection(db, 'tutoring_worksheets'),
          where('userId', '==', uid),
          limit(50)
        );
        const snap = await getDocs(q);
        const list: ScannedWorksheet[] = [];
        snap.forEach((d) => {
          const data = d.data() as ScannedWorksheet & { userId?: string };
          if (data && Array.isArray(data.questions)) {
            list.push({
              ...data,
              id: data.id || d.id,
            });
          }
        });
        return { readable: true, list };
      } catch {
        return { readable: false, list: [] as ScannedWorksheet[] };
      }
    })(),
  ]);

  const combinedDeleted = Array.from(new Set([...localDeleted, ...serverData.deletedIds]));
  saveDeletedIds(uid, combinedDeleted);
  const deletedSet = new Set(combinedDeleted);

  const cloudMerged = mergeWorksheetLists(
    serverData.worksheets,
    mergeWorksheetLists(collectionResult.list, mirrorResult)
  ).filter((w) => !deletedSet.has(w.id));

  const fullMerged = mergeWorksheetLists(cloudMerged, localList).filter(
    (w) => !deletedSet.has(w.id)
  );

  saveLocalWorksheetsForUser(uid, fullMerged);

  // Backfill any worksheets present locally/in one store so every store has the full list
  const serverIds = new Set(serverData.worksheets.map((w) => w.id));
  const missingOnServer = fullMerged.filter((w) => !serverIds.has(w.id));

  const mirrorIds = new Set(mirrorResult.map((w) => w.id));
  const missingInMirror = fullMerged.filter((w) => !mirrorIds.has(w.id));

  const collectionIds = new Set(collectionResult.list.map((w) => w.id));
  const missingInCollection = collectionResult.readable
    ? fullMerged.filter((w) => !collectionIds.has(w.id))
    : [];

  if (
    (token && missingOnServer.length > 0) ||
    missingInMirror.length > 0 ||
    missingInCollection.length > 0
  ) {
    void (async () => {
      if (token && missingOnServer.length > 0) {
        await pushServerWorksheets(token, missingOnServer);
      }
      if (collectionResult.readable && missingInCollection.length > 0) {
        for (const ws of missingInCollection.slice(0, 15)) {
          try {
            await setDoc(
              doc(db, 'tutoring_worksheets', ws.id),
              stripUndefinedDeep({
                ...toCompactCloudWorksheet(ws),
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
      if (missingInMirror.length > 0) {
        await upsertUserMirror(uid, fullMerged);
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
  unmarkDeletedLocally(uid, ws.id);
  saveLocalWorksheetsForUser(uid, allWorksheets);

  const token = await getFirebaseIdToken();
  let anySucceeded = false;

  const [serverOk, collectionOk, mirrorOk] = await Promise.all([
    pushServerWorksheets(token, [ws]),
    (async () => {
      try {
        await setDoc(
          doc(db, 'tutoring_worksheets', ws.id),
          stripUndefinedDeep({
            ...toCompactCloudWorksheet(ws),
            userId: uid,
            updatedAt: new Date().toISOString(),
          }),
          { merge: true }
        );
        return true;
      } catch {
        return false;
      }
    })(),
    upsertUserMirror(uid, allWorksheets),
  ]);

  anySucceeded = serverOk || collectionOk || mirrorOk;
  if (!anySucceeded) {
    logFirestoreError(
      new Error('Failed to sync worksheet to both server and Firestore'),
      OperationType.UPDATE,
      `users/${uid}`
    );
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
  saveLocalWorksheetsForUser(uid, allWorksheets);
  const token = await getFirebaseIdToken();

  const [serverOk, collectionOk, mirrorOk] = await Promise.all([
    (async () => {
      if (!token) return false;
      try {
        const res = await fetch(`/api/worksheets/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title: newTitle }),
        });
        return res.ok;
      } catch {
        return false;
      }
    })(),
    (async () => {
      try {
        await updateDoc(doc(db, 'tutoring_worksheets', id), {
          title: newTitle,
          updatedAt: new Date().toISOString(),
        });
        return true;
      } catch {
        return false;
      }
    })(),
    upsertUserMirror(uid, allWorksheets),
  ]);

  return { ok: serverOk || collectionOk || mirrorOk };
}

export async function syncDeleteWorksheetFromCloud(
  uid: string,
  id: string,
  remainingWorksheets: ScannedWorksheet[]
): Promise<{ ok: boolean }> {
  if (!uid) return { ok: false };
  markDeletedLocally(uid, id);
  saveLocalWorksheetsForUser(uid, remainingWorksheets);
  const token = await getFirebaseIdToken();

  const [serverOk, collectionOk, mirrorOk] = await Promise.all([
    (async () => {
      if (!token) return false;
      try {
        const res = await fetch(`/api/worksheets/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        return res.ok;
      } catch {
        return false;
      }
    })(),
    (async () => {
      try {
        await deleteDoc(doc(db, 'tutoring_worksheets', id));
        return true;
      } catch {
        return false;
      }
    })(),
    upsertUserMirror(uid, remainingWorksheets),
  ]);

  return { ok: serverOk || collectionOk || mirrorOk };
}

export async function syncAllWorksheetsToCloud(
  uid: string,
  allWorksheets: ScannedWorksheet[]
): Promise<{ ok: boolean }> {
  if (!uid) return { ok: false };
  saveLocalWorksheetsForUser(uid, allWorksheets);
  const token = await getFirebaseIdToken();

  const serverOk = await pushServerWorksheets(token, allWorksheets.slice(0, 40));

  let collectionOk = false;
  for (const ws of allWorksheets.slice(0, 20)) {
    try {
      await setDoc(
        doc(db, 'tutoring_worksheets', ws.id),
        stripUndefinedDeep({
          ...toCompactCloudWorksheet(ws),
          userId: uid,
          updatedAt: new Date().toISOString(),
        }),
        { merge: true }
      );
      collectionOk = true;
    } catch {
      break;
    }
  }

  const mirrorOk = await upsertUserMirror(uid, allWorksheets);

  return { ok: serverOk || collectionOk || mirrorOk };
}
