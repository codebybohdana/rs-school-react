import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { CharacterList } from '../components/CharacterList';
import { Pagination } from '../components/Pagination';
import { useCharacters } from '../hooks/useCharacters';

// Stage 6: invalid values like "abc", "0", "-3" fall back to 1 here, but the URL is not fixed yet.
function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function CharactersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Derived from the URL on every render — no copy in useState.
  const page = parsePage(searchParams.get('page'));
  const search = searchParams.get('search') ?? '';

  // The page number must always be in the URL; add it without creating a history entry.
  useEffect(() => {
    if (!searchParams.has('page')) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', '1');
          return next;
        },
        { replace: true },
      );
    }
  }, [searchParams, setSearchParams]);

  const state = useCharacters(page, search);

  return (
    <section>
      <h2>Characters</h2>
      {state.status === 'loading' && <p>Loading…</p>}
      {state.status === 'error' && <p role="alert">{state.error.message}</p>}
      {state.status === 'success' && (
        <>
          <CharacterList characters={state.data.results} />
          {state.data.info.pages > 1 && (
            <Pagination page={page} totalPages={state.data.info.pages} />
          )}
        </>
      )}
    </section>
  );
}
