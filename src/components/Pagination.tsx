import { Link } from 'react-router';

interface PaginationProps {
  page: number;
  totalPages: number;
  getPageLink: (page: number) => string;
}

// Presentational: the parent decides what a page URL looks like.
export function Pagination({ page, totalPages, getPageLink }: PaginationProps) {
  return (
    <nav className="pagination" aria-label="Pagination">
      {page > 1 ? <Link to={getPageLink(page - 1)}>Previous</Link> : <span>Previous</span>}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? <Link to={getPageLink(page + 1)}>Next</Link> : <span>Next</span>}
    </nav>
  );
}
