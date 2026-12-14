import { useEffect } from 'react';
import { fetchCurrentWeather } from '../api/openMeteo';
import { getErrorMessage } from '../hooks/useWeatherSearch';
import type { SavedLocation, WeatherData } from '../types/weather';
import { formatTemperature, toCelsius } from '../utils/temperature';
import styles from './SavedLocations.module.css';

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
  const { id, name, latitude, longitude, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') return;

    const controller = new AbortController();

    async function load() {
      try {
        const current = await fetchCurrentWeather(latitude, longitude, units, controller.signal);

        if (controller.signal.aborted) return;

        onRefreshSuccess(id, {
          tempC: toCelsius(current.temperature_2m, units),
          code: current.weather_code,
          fetchedAt: Date.now(),
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        onRefreshError(id, getErrorMessage(error));
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [status, id, latitude, longitude, units, onRefreshSuccess, onRefreshError]);

  return (
    <li className={styles['item']} data-status={status}>
      <h3>{name}</h3>

      {location.weather ? (
        <>
          <p>{formatTemperature(location.weather.tempC, units)}</p>

          <p>Weather code: {location.weather.code}</p>
        </>
      ) : (
        <p>No weather data yet.</p>
      )}

      {status === 'loading' && <output>Updating weather...</output>}

      {status === 'error' && <p role="alert">{location.error}</p>}

      <button
        type="button"
        aria-label={`Refresh ${name} (${units})`}
        disabled={status === 'loading'}
        onClick={() => onRefresh(id)}
      >
        Refresh
      </button>

      <button type="button" aria-label={`Remove ${name} (${units})`} onClick={() => onRemove(id)}>
        Remove
      </button>
    </li>
  );
}
