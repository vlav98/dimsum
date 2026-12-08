import { useEffect, useState } from 'react';
import {
  errorMessage,
  getJson,
  mutate,
  type SavedPrompt,
} from '../../../lib/api';

export function useCharacters() {
  const [characters, setCharacters] = useState<SavedPrompt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    void getJson<SavedPrompt[]>('/api/me/saved-prompts')
      .then((prompts) => {
        if (active)
          setCharacters(prompts.filter((prompt) => prompt.kind === 'oc'));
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
  }, [refreshKey]);

  async function saveNotes(character: SavedPrompt, notes: string) {
    setBusy(character.id);
    setError('');
    try {
      const response = await mutate(
        `/api/me/characters/${encodeURIComponent(character.id)}/notes`,
        'PUT',
        { notes },
      );
      const updated = (await response.json()) as SavedPrompt;
      setCharacters((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      return true;
    } catch (cause) {
      setError(errorMessage(cause));
      return false;
    } finally {
      setBusy('');
    }
  }

  async function remove(character: SavedPrompt) {
    if (!window.confirm('Delete this character? This cannot be undone.'))
      return;
    setBusy(character.id);
    setError('');
    try {
      await mutate(
        `/api/me/saved-prompts/${encodeURIComponent(character.id)}`,
        'DELETE',
      );
      setCharacters((current) =>
        current.filter((item) => item.id !== character.id),
      );
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy('');
    }
  }

  return {
    characters,
    loading,
    error,
    busy,
    saveNotes,
    remove,
    refresh: () => setRefreshKey((key) => key + 1),
  };
}
