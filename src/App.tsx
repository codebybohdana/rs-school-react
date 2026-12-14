import { useCallback, useReducer, useState } from 'react';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { SavedLocations } from './components/SavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';
import { useLocalStorage } from './hooks/useLocalStorage';
import { savedLocationsReducer } from './state/savedLocationsReducer';
import { ErrorTrigger } from './components/ErrorTrigger';
import { loadSavedLocations, SAVED_LOCATIONS_KEY } from './state/savedLocationsStorage';
import type { SearchQuery, SearchResult, Units, WeatherData } from './types/weather';
import './styles/global.css';
import styles from './App.module.css';

export function App() {
  const [query, setQuery] = useState<SearchQuery | null>(null);

  const { status, result, error } = useWeatherSearch(query);

  const [locations, dispatch] = useReducer(savedLocationsReducer, undefined, loadSavedLocations);

  useLocalStorage(SAVED_LOCATIONS_KEY, locations);

  function handleSearch(city: string, units: Units) {
    setQuery({ city, units });
  }

  const handleSave = useCallback((result: SearchResult) => {
    dispatch({
      type: 'add',
      location: {
        ...result,
        id: crypto.randomUUID(),
        status: 'success',
      },
    });
  }, []);

  const handleRemove = useCallback((id: string) => {
    dispatch({
      type: 'remove',
      id,
    });
  }, []);

  const handleRefresh = useCallback((id: string) => {
    dispatch({
      type: 'refreshStart',
      id,
    });
  }, []);

  const handleRefreshSuccess = useCallback((id: string, weather: WeatherData) => {
    dispatch({
      type: 'refreshSuccess',
      id,
      weather,
    });
  }, []);

  const handleRefreshError = useCallback((id: string, error: string) => {
    dispatch({
      type: 'refreshError',
      id,
      error,
    });
  }, []);

  return (
    <main className={styles['main']}>
      <h1>Weather Dashboard</h1>

      <section aria-label="Search">
        <SearchBar onSearch={handleSearch} />
      </section>

      <section aria-label="Results" className={styles['results']}>
        {status === 'loading' && <output>Loading weather...</output>}

        {status === 'error' && <p role="alert">{error}</p>}

        {status === 'success' && result && <WeatherCard result={result} onSave={handleSave} />}
      </section>

      <SavedLocations
        locations={locations}
        onRemove={handleRemove}
        onRefresh={handleRefresh}
        onRefreshSuccess={handleRefreshSuccess}
        onRefreshError={handleRefreshError}
      />

      <footer className={styles['footer']}>
        <ErrorTrigger />
      </footer>
    </main>
  );
}
