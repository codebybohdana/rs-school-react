import { useEffect } from 'react';
import type { SavedLocation, WeatherData } from '../types/weather';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefresh: (id: string) => void;
  onRefreshSuccess: (id: string, weather: WeatherData) => void;
  onRefreshError: (id: string, error: string) => void;
}

export function SavedLocationItem({
  location,
  onRemove,
  onRefresh,
  onRefreshSuccess,
  onRefreshError,
}: SavedLocationItemProps) {
  const { id, latitude, longitude, units, status } = location;

  // Decision: each item owns its refetch effect + AbortController.
  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();

    // TODO: async function load():
    //   const current = await fetchCurrentWeather(latitude, longitude, units, controller.signal);
    //   if aborted → return
    //   onRefreshSuccess(id, { tempC: toCelsius(...), code: current.weather_code, fetchedAt: Date.now() })
    //   catch: aborted / AbortError → return; otherwise onRefreshError(id, getErrorMessage(error))
    //   (export getErrorMessage from useWeatherSearch.ts or move it to src/utils to reuse it)
    // void load();

    return () => {
      controller.abort();
    };
    // ⚠ If App passes NEW callback functions on every render, this effect re-runs (abort + refetch)
    // whenever App re-renders while loading. Make the callbacks stable — e.g. pass functions that
    // only call `dispatch` (it is stable) wrapped in useCallback, or pass `dispatch` itself.
  }, [status, id, latitude, longitude, units, onRefreshSuccess, onRefreshError]);

  return (
    <li>
      <h3>{location.name}</h3>

      {/* TODO: status 'loading' → <output>…</output>
          TODO: status 'error'   → <p role="alert">{location.error}</p>
          TODO: location.weather → formatTemperature(location.weather.tempC, units)
                (weather is optional — narrow it first) */}

      {/* TODO: unique accessible names, e.g. aria-label={`Refresh ${location.name}`};
          disable Refresh while loading */}
      <button type="button" onClick={() => onRefresh(id)}>
        Refresh
      </button>
      <button type="button" onClick={() => onRemove(id)}>
        Remove
      </button>
    </li>
  );
}
