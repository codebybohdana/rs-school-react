import { useEffect, useState } from 'react';
import { getCharacters } from '../api/characters';
import type { CharactersResponse } from '../api/types';

// One state value, three mutually exclusive shapes — "loading with a stale error" can't exist.
export type CharactersState =
  | { status: 'loading' }
  | { status: 'success'; data: CharactersResponse }
  | { status: 'error'; error: Error };

type FinishedState = Exclude<CharactersState, { status: 'loading' }>;

export function useCharacters(page: number, search: string): CharactersState {
  // Which request this result belongs to, so a result for page 1 is never shown as page 2.
  const requestKey = `${page}|${search}`;
  const [result, setResult] = useState<{ key: string; state: FinishedState } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const key = `${page}|${search}`;

    getCharacters({ page, search }, controller.signal)
      .then((data) => setResult({ key, state: { status: 'success', data } }))
      .catch((error: unknown) => {
        // A cancelled (stale) request is expected — don't show it as an error.
        if (controller.signal.aborted) {
          return;
        }
        setResult({
          key,
          state: {
            status: 'error',
            error: error instanceof Error ? error : new Error('Unknown error'),
          },
        });
      });

    return () => controller.abort();
  }, [page, search]);

  // Derived during render: no result for the current request yet → loading.
  if (result?.key !== requestKey) {
    return { status: 'loading' };
  }
  return result.state;
}
