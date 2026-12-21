import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

// Missing or invalid values (null, "abc", "0", "-3", "1.5") become 1; the effect below fixes the URL.
function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

// New search: copy the other params, reset to page 1, set or remove `search`.
function withSearch(current: URLSearchParams, value: string): URLSearchParams {
  const next = new URLSearchParams(current);

  next.set('page', '1');

  if (value) {
    next.set('search', value);
  } else {
    next.delete('search');
  }

  return next;
}

function toUrl(pathname: string, params: URLSearchParams): string {
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

// Everything the catalog reads from / writes to the URL lives here. The URL is the only source of truth.
export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // Derived from the URL on every render — no copy in useState.
  const page = parsePage(searchParams.get('page'));
  const search = searchParams.get('search') ?? '';

  // The URL must always show the page that is on screen: if the raw value differs from the
  // normalized one (missing, "abc", "-3", "01"), rewrite it without creating a history entry.
  useEffect(() => {
    if (searchParams.get('page') !== String(page)) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', String(page));
          return next;
        },
        { replace: true },
      );
    }
  }, [page, searchParams, setSearchParams]);

  // A new search is a user action: keep it in history (no replace) and go back to page 1.
  // Navigates to "/" so open details close — the selected character may not be in the new results.
  const applySearch = (value: string) => {
    navigate(toUrl('/', withSearch(searchParams, value)));
  };

  // Links that keep the current query (`page`, `search`, …) when opening or closing details.
  const detailsLink = (id: number) => toUrl(`/character/${id}`, searchParams);
  const listLink = toUrl('/', searchParams);

  // Changing the page also goes to "/" (closes details), keeping the other params.
  const pageLink = (target: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(target));
    return toUrl('/', next);
  };

  return { page, search, applySearch, detailsLink, listLink, pageLink };
}
