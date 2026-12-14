import type { SavedLocation, WeatherData } from '../types/weather';
import { readLocalStorage } from '../hooks/useLocalStorage';

export const SAVED_LOCATIONS_KEY = 'weather-dashboard:saved-locations';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isWeatherData(value: unknown): value is WeatherData {
  return (
    isRecord(value) &&
    isFiniteNumber(value['tempC']) &&
    isFiniteNumber(value['code']) &&
    isFiniteNumber(value['fetchedAt'])
  );
}

function isSavedLocation(value: unknown): value is SavedLocation {
  return (
    isRecord(value) &&
    typeof value['id'] === 'string' &&
    typeof value['name'] === 'string' &&
    isFiniteNumber(value['latitude']) &&
    isFiniteNumber(value['longitude']) &&
    (value['units'] === 'metric' || value['units'] === 'imperial') &&
    (value['status'] === 'idle' ||
      value['status'] === 'loading' ||
      value['status'] === 'success' ||
      value['status'] === 'error') &&
    (value['weather'] === undefined || isWeatherData(value['weather'])) &&
    (value['error'] === undefined || typeof value['error'] === 'string')
  );
}

export function isSavedLocationList(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every(isSavedLocation);
}

export function normalizeAfterReload(locations: SavedLocation[]): SavedLocation[] {
  return locations.map((location) => {
    if (location.status !== 'loading') {
      return location;
    }

    return {
      ...location,
      status: location.weather ? 'success' : 'idle',
      error: undefined,
    };
  });
}

export function loadSavedLocations(): SavedLocation[] {
  const locations = readLocalStorage<SavedLocation[]>(SAVED_LOCATIONS_KEY, [], isSavedLocationList);

  return normalizeAfterReload(locations);
}
