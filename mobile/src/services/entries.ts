import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { getFirebaseDb, isFirebaseConfigured } from '@/config/firebase';
import type { JournalEntry } from '@/types';

const LOCAL_ENTRIES_KEY = '@journal/entries/';

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  return Date.now();
}

function entryFromDoc(id: string, data: Record<string, unknown>, userId: string): JournalEntry {
  return {
    id,
    userId,
    title: (data.title as string) ?? '',
    body: (data.body as string) ?? '',
    createdAt: toMillis(data.createdAt),
    updatedAt: toMillis(data.updatedAt),
    emotion: data.emotion as string | undefined,
    moodRow: data.moodRow as number | undefined,
    moodCol: data.moodCol as number | undefined,
    sentimentEnabled: data.sentimentEnabled as boolean | undefined,
  };
}

// Local fallback when Firebase is not configured (dev/demo mode)
async function getLocalEntries(userId: string): Promise<JournalEntry[]> {
  const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
  const raw = await AsyncStorage.getItem(`${LOCAL_ENTRIES_KEY}${userId}`);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as JournalEntry[];
  } catch {
    return [];
  }
}

async function saveLocalEntries(userId: string, entries: JournalEntry[]): Promise<void> {
  const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
  await AsyncStorage.setItem(`${LOCAL_ENTRIES_KEY}${userId}`, JSON.stringify(entries));
}

export async function fetchEntries(userId: string): Promise<JournalEntry[]> {
  if (!isFirebaseConfigured()) {
    return getLocalEntries(userId);
  }

  const db = getFirebaseDb();
  const q = query(
    collection(db, 'entries'),
    where('userId', '==', userId),
    orderBy('updatedAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => entryFromDoc(d.id, d.data(), userId));
}

export async function fetchEntry(userId: string, entryId: string): Promise<JournalEntry | null> {
  if (!isFirebaseConfigured()) {
    const entries = await getLocalEntries(userId);
    return entries.find((e) => e.id === entryId) ?? null;
  }

  const db = getFirebaseDb();
  const ref = doc(db, 'entries', entryId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  if (data.userId !== userId) return null;
  return entryFromDoc(snap.id, data, userId);
}

export async function upsertEntry(
  userId: string,
  entry: Partial<JournalEntry> & { id: string },
): Promise<JournalEntry> {
  const now = Date.now();
  const payload: JournalEntry = {
    id: entry.id,
    userId,
    title: entry.title ?? '',
    body: entry.body ?? '',
    createdAt: entry.createdAt ?? now,
    updatedAt: now,
    emotion: entry.emotion,
    moodRow: entry.moodRow,
    moodCol: entry.moodCol,
    sentimentEnabled: entry.sentimentEnabled,
  };

  if (!isFirebaseConfigured()) {
    const entries = await getLocalEntries(userId);
    const idx = entries.findIndex((e) => e.id === entry.id);
    if (idx >= 0) {
      entries[idx] = { ...entries[idx], ...payload, createdAt: entries[idx].createdAt };
    } else {
      entries.unshift(payload);
    }
    await saveLocalEntries(userId, entries);
    return payload;
  }

  const db = getFirebaseDb();
  const ref = doc(db, 'entries', entry.id);
  const existing = await getDoc(ref);
  await setDoc(
    ref,
    {
      ...payload,
      createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
  return payload;
}

export async function deleteEntry(userId: string, entryId: string): Promise<void> {
  if (!isFirebaseConfigured()) {
    const entries = await getLocalEntries(userId);
    await saveLocalEntries(
      userId,
      entries.filter((e) => e.id !== entryId),
    );
    return;
  }

  const db = getFirebaseDb();
  await deleteDoc(doc(db, 'entries', entryId));
}

export function createEntryId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
