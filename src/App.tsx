import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import type { Units } from './types/weather';

export function App() {
  const [search, setSearch] = useState<{
    city: string;
    units: Units;
  } | null>(null);

  function handleSearch(city: string, units: Units) {
    setSearch({ city, units });
  }

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section aria-label="Search">
        <SearchBar onSearch={handleSearch} />
      </section>

      <section aria-label="Results">
        {search && (
          <p>
            Searching for {search.city} ({search.units})
          </p>
        )}
      </section>
    </main>
  );
}
