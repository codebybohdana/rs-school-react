import { Link, useParams } from 'react-router';
import { ApiError } from '../api/characters';
import { useCharacter } from '../hooks/useCharacter';
import { useCatalogParams } from '../hooks/useCatalogParams';

export function CharacterDetails() {
  const { id } = useParams();
  const state = useCharacter(Number(id));
  const { listLink } = useCatalogParams();

  return (
    <aside>
      <Link to={listLink}>Close</Link>

      {state.status === 'loading' && <p>Loading...</p>}

      {state.status === 'error' && (
        <p role="alert">
          {state.error instanceof ApiError && state.error.status === 404
            ? 'Character not found'
            : 'Something went wrong'}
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
