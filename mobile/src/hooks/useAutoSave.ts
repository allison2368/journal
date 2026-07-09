import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { saveDraft, loadDraft, clearDraft } from '@/services/drafts';
import { upsertEntry } from '@/services/entries';
import type { JournalEntry } from '@/types';

type AutoSaveState = {
  saving: boolean;
  lastSaved: number | null;
  dirty: boolean;
};

export function useAutoSave(
  userId: string,
  entryId: string,
  title: string,
  body: string,
  options?: {
    emotion?: string;
    moodRow?: number;
    moodCol?: number;
    sentimentEnabled?: boolean;
    createdAt?: number;
  },
) {
  const [state, setState] = useState<AutoSaveState>({
    saving: false,
    lastSaved: null,
    dirty: false,
  });
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef({ title, body, options });

  latestRef.current = { title, body, options };

  const persist = useCallback(async () => {
    const { title: t, body: b, options: opts } = latestRef.current;
    setState((s) => ({ ...s, saving: true }));

    try {
      await saveDraft(userId, {
        entryId,
        title: t,
        body: b,
        updatedAt: Date.now(),
      });

      const entry: Partial<JournalEntry> & { id: string } = {
        id: entryId,
        title: t,
        body: b,
        createdAt: opts?.createdAt,
        emotion: opts?.emotion,
        moodRow: opts?.moodRow,
        moodCol: opts?.moodCol,
        sentimentEnabled: opts?.sentimentEnabled,
      };
      await upsertEntry(userId, entry);

      setState({ saving: false, lastSaved: Date.now(), dirty: false });
    } catch {
      setState((s) => ({ ...s, saving: false }));
    }
  }, [userId, entryId]);

  const scheduleSave = useCallback(() => {
    setState((s) => ({ ...s, dirty: true }));
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(persist, 800);
  }, [persist]);

  useEffect(() => {
    scheduleSave();
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [title, body, options?.emotion, options?.moodRow, options?.moodCol]);

  useEffect(() => {
    const handleAppState = (next: AppStateStatus) => {
      if (next === 'background' || next === 'inactive') {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        persist();
      }
    };
    const sub = AppState.addEventListener('change', handleAppState);
    return () => sub.remove();
  }, [persist]);

  const restoreDraft = useCallback(async () => {
    return loadDraft(userId, entryId);
  }, [userId, entryId]);

  const finalize = useCallback(async () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    await persist();
    await clearDraft(userId, entryId);
  }, [persist, userId, entryId]);

  return { ...state, scheduleSave, restoreDraft, finalize, flush: persist };
}
