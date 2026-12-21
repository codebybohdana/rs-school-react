import { Link, useOutletContext, useParams } from 'react-router';
import { ApiError } from '../api/characters';
import { errorMessage } from '../api/errorMessage';
import { useCharacter } from '../hooks/useCharacter';
import type { CatalogOutletContext } from '../pages/CharactersPage';

// "abc", "0", "-1", "1.5" → null: no request is sent for an id that can't exist.
function parseId(value: string | undefined): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function CharacterDetails() {
  const { id } = useParams();
  const state = useCharacter(parseId(id));
  // From <Outlet context> in CharactersPage — no second copy of the URL-normalizing hook here.
  const { listLink } = useOutletContext<CatalogOutletContext>();

  return (
    <aside className="character-details">
      <Link className="character-details__close" to={listLink}>
        Close
      </Link>

      {state.status === 'loading' && <p>Loading...</p>}

      {state.status === 'error' && (
        <p role="alert">
          {state.error instanceof ApiError && state.error.status === 404
            ? 'Character not found'
            : errorMessage(state.error)}
        </p>
      )}

      {state.status === 'success' && (
        <>
          <img src={state.data.image} alt={state.data.name} />
          <h2>{state.data.name}</h2>
          <p>Status: {state.data.status}</p>
          <p>Species: {state.data.species}</p>
          <p>Gender: {state.data.gender}</p>
          <p>Origin: {state.data.origin.name}</p>
          <p>Location: {state.data.location.name}</p>
        </>
      )}
    </aside>
  );
}
