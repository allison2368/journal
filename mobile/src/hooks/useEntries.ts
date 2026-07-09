import { useCallback, useEffect, useState } from 'react';
import { fetchEntries, deleteEntry as removeEntry } from '@/services/entries';
import type { JournalEntry } from '@/types';

export function useEntries(userId: string | undefined) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) {
      setEntries([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchEntries(userId);
      setEntries(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load entries');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const deleteEntry = useCallback(
    async (entryId: string) => {
      if (!userId) return;
      await removeEntry(userId, entryId);
      setEntries((prev) => prev.filter((e) => e.id !== entryId));
    },
    [userId],
  );

  return { entries, loading, error, refresh, deleteEntry };
}
