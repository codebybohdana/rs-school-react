import { Outlet } from 'react-router';
import { CharacterList } from '../components/CharacterList';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';
import { useCatalogParams } from '../hooks/useCatalogParams';
import { useCharacters } from '../hooks/useCharacters';

export function CharactersPage() {
  const { page, search, applySearch, detailsLink, pageLink } = useCatalogParams();
  const state = useCharacters(page, search);

  return (
    <section>
      <h2>Characters</h2>
      <SearchForm key={search} initialValue={search} onSearch={applySearch} />
      <div className="catalog">
        <div className="catalog__list">
          {state.status === 'loading' && <p>Loading…</p>}
          {state.status === 'error' && <p role="alert">{state.error.message}</p>}
          {state.status === 'success' && (
            <>
              <CharacterList characters={state.data.results} getDetailsLink={detailsLink} />
              {state.data.info.pages > 1 && (
                <Pagination page={page} totalPages={state.data.info.pages} getPageLink={pageLink} />
              )}
            </>
          )}
        </div>
        {/* Child route renders here: nothing on "/", CharacterDetails on "/character/:id". */}
        <Outlet />
      </div>
    </section>
  );
}
