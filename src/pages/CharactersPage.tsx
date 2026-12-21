import { CharacterList } from '../components/CharacterList';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';
import { useCatalogParams } from '../hooks/useCatalogParams';
import { useCharacters } from '../hooks/useCharacters';

export function CharactersPage() {
  const { page, search, applySearch } = useCatalogParams();
  const state = useCharacters(page, search);

  return (
    <section>
      <h2>Characters</h2>
      <SearchForm key={search} initialValue={search} onSearch={applySearch} />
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
