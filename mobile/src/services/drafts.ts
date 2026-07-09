import AsyncStorage from '@react-native-async-storage/async-storage';
import type { DraftData } from '@/types';

const DRAFT_PREFIX = '@journal/draft/';

export async function saveDraft(userId: string, draft: DraftData): Promise<void> {
  await AsyncStorage.setItem(`${DRAFT_PREFIX}${userId}/${draft.entryId}`, JSON.stringify(draft));
}

export async function loadDraft(userId: string, entryId: string): Promise<DraftData | null> {
  const raw = await AsyncStorage.getItem(`${DRAFT_PREFIX}${userId}/${entryId}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DraftData;
  } catch {
    return null;
  }
}

export async function clearDraft(userId: string, entryId: string): Promise<void> {
  await AsyncStorage.removeItem(`${DRAFT_PREFIX}${userId}/${entryId}`);
}

export async function listDraftKeys(userId: string): Promise<string[]> {
  const allKeys = await AsyncStorage.getAllKeys();
  const prefix = `${DRAFT_PREFIX}${userId}/`;
  return allKeys.filter((k) => k.startsWith(prefix)).map((k) => k.replace(prefix, ''));
}
