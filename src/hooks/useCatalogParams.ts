import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

// Stage 6: invalid values like "abc", "0", "-3" fall back to 1 here, but the URL is not fixed yet.
function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

// Everything the catalog reads from / writes to the URL lives here. The URL is the only source of truth.
export function useCatalogParams() {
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

  // A new search is a user action: keep it in history (no replace) and go back to page 1.
  const applySearch = (value: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);

      next.set('page', '1');

      if (value) {
        next.set('search', value);
      } else {
        next.delete('search');
      }

      return next;
    });
  };

  return { page, search, applySearch };
}
