import { Link } from 'react-router';
import { ApiError } from '../api/characters';
import { errorMessage } from '../api/errorMessage';

interface ListErrorProps {
  error: Error;
  firstPageLink: string;
}

export function ListError({ error, firstPageLink }: ListErrorProps) {
  // For the list a 404 means "this page number doesn't exist" (see getCharacters).
  if (error instanceof ApiError && error.status === 404) {
    return (
      <div role="alert">
        <p>Page not found.</p>
        <Link to={firstPageLink}>Go to the first page</Link>
      </div>
    );
  }

  return <p role="alert">{errorMessage(error)}</p>;
}
