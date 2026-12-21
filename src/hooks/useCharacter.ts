import { useEffect, useState } from 'react';
import { getCharacter } from '../api/characters';
import type { Character } from '../api/types';

// Same pattern as useCharacters: one result tagged with the id it belongs to; loading is derived.
export type CharacterState =
  | { status: 'loading' }
  | { status: 'success'; data: Character }
  | { status: 'error'; error: Error };

type FinishedState = Exclude<CharacterState, { status: 'loading' }>;

export function useCharacter(id: number): CharacterState {
  const [result, setResult] = useState<{ id: number; state: FinishedState } | null>(null);

  useEffect(() => {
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

  if (result?.id !== id) {
    return { status: 'loading' };
  }
  return result.state;
}
