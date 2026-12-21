import { Outlet } from 'react-router';
import { CharacterList } from '../components/CharacterList';
import { ListError } from '../components/ListError';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';
import { useCatalogParams } from '../hooks/useCatalogParams';
import { useCharacters } from '../hooks/useCharacters';

// What CharactersPage hands to its child route (CharacterDetails) through <Outlet context>.
export interface CatalogOutletContext {
  listLink: string;
}

export function CharactersPage() {
  const { page, search, applySearch, detailsLink, listLink, pageLink } = useCatalogParams();
  const state = useCharacters(page, search);
  const outletContext: CatalogOutletContext = { listLink };

  return (
    <section>
      <h2>Characters</h2>
      <SearchForm key={search} initialValue={search} onSearch={applySearch} />
      <div className="catalog">
        <div className="catalog__list">
          {state.status === 'loading' && <p>Loading…</p>}
          {state.status === 'error' && (
            <ListError error={state.error} firstPageLink={pageLink(1)} />
          )}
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
        <Outlet context={outletContext} />
      </div>
    </section>
  );
}
