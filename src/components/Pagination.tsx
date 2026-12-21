import { Link, useSearchParams } from 'react-router';

interface PaginationProps {
  page: number;
  totalPages: number;
}

export function Pagination({ page, totalPages }: PaginationProps) {
  const [searchParams] = useSearchParams();

  // Copy current params so `search` (and anything else) survives a page change.
  const searchFor = (target: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(target));
    return `?${params.toString()}`;
  };

  return (
    <nav aria-label="Pagination">
      {page > 1 ? <Link to={searchFor(page - 1)}>Previous</Link> : <span>Previous</span>}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? <Link to={searchFor(page + 1)}>Next</Link> : <span>Next</span>}
    </nav>
  );
}
