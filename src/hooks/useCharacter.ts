import { useEffect, useState } from 'react';
import { ApiError, getCharacter } from '../api/characters';
import type { Character } from '../api/types';

// Same pattern as useCharacters: one result tagged with the id it belongs to; loading is derived.
export type CharacterState =
  | { status: 'loading' }
  | { status: 'success'; data: Character }
  | { status: 'error'; error: Error };

type FinishedState = Exclude<CharacterState, { status: 'loading' }>;

const INVALID_ID: FinishedState = {
  status: 'error',
  error: new ApiError(404, 'Character not found'),
};

// `null` = the id in the URL is not a valid one. Hooks can't be called conditionally, so the
// hook is always called and decides itself not to fetch.
export function useCharacter(id: number | null): CharacterState {
  const [result, setResult] = useState<{ id: number; state: FinishedState } | null>(null);

  useEffect(() => {
    if (id === null) {
      return;
    }
    const controller = new AbortController();

    getCharacter(id, controller.signal)
      .then((data) => setResult({ id, state: { status: 'success', data } }))
      .catch((error: unknown) => {
        // Clicking 1 → 2 → 3 quickly aborts the stale requests — not an error.
        if (controller.signal.aborted) {
          return;
        }
        setResult({
          id,
          state: {
            status: 'error',
            error: error instanceof Error ? error : new Error('Unknown error'),
          },
        });
      });

    return () => controller.abort();
  }, [id]);

  if (id === null) {
    return INVALID_ID;
  }
  if (result?.id !== id) {
    return { status: 'loading' };
  }
  return result.state;
}
