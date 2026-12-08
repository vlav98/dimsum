import { useEffect, useState } from 'react';
import { errorMessage, getJson, mutate } from '../../../lib/api';
import type { PoolDraft, PoolEntry, PoolMode } from '../types';

export function usePromptPool(guildId: string) {
  const [mode, setMode] = useState<PoolMode>('builtin_custom');
  const [entries, setEntries] = useState<PoolEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const base = `/api/guilds/${encodeURIComponent(guildId)}/prompt-pool`;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    void getJson<{ mode: PoolMode; entries: PoolEntry[] }>(base)
      .then((data) => {
        if (active) {
          setMode(data.mode);
          setEntries(data.entries);
          setLoaded(true);
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(errorMessage(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [base, refreshKey]);

  async function saveMode(next: PoolMode) {
    setBusy(true);
    setError('');
    try {
      await mutate(`${base}/mode`, 'PUT', { mode: next });
      setMode(next);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function save(entry: PoolDraft, id?: string): Promise<boolean> {
    setBusy(true);
    setError('');
    try {
      const url = id
        ? `${base}/entries/${encodeURIComponent(id)}`
        : `${base}/entries`;
      const response = await mutate(url, id ? 'PUT' : 'POST', entry);
      const result = (await response.json()) as PoolEntry;
      setEntries((current) =>
        id
          ? current.map((item) => (item.id === id ? result : item))
          : [...current, result],
      );
      return true;
    } catch (cause) {
      setError(errorMessage(cause));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function remove(entry: PoolEntry) {
    if (!window.confirm('Delete this custom prompt entry?')) return;
    setBusy(true);
    setError('');
    try {
      await mutate(`${base}/entries/${encodeURIComponent(entry.id)}`, 'DELETE');
      setEntries((current) => current.filter((item) => item.id !== entry.id));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return {
    mode,
    entries,
    loading,
    loaded,
    error,
    busy,
    saveMode,
    save,
    remove,
    refresh: () => setRefreshKey((key) => key + 1),
  };
}
