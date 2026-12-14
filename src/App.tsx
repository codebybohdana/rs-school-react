import { useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import type { SearchQuery, Units } from './types/weather';

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);

  const { status, result, error } = useWeatherSearch(query);

  function handleSearch(city: string, units: Units) {
    setQuery({ city, units });
  }

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <section aria-label="Search">
        <SearchBar onSearch={handleSearch} />
      </section>

      <section aria-label="Results">
        {status === 'loading' && <output>Loading weather...</output>}

        {status === 'error' && <p role="alert">{error}</p>}

        {status === 'success' && result && <WeatherCard result={result} />}
      </section>
    </main>
  );
}
