import type { SavedLocation } from '../types/weather';
import { readLocalStorage } from '../hooks/useLocalStorage';

export const SAVED_LOCATIONS_KEY = 'weather-dashboard:saved-locations';

// Type guard for data coming from localStorage.
export function isSavedLocationList(value: unknown): value is SavedLocation[] {
  // TODO: Array.isArray(value) && value.every(item => ...)
  // Check at least: object, string id/name, number latitude/longitude, units is 'metric' | 'imperial'.
  // Hint: `typeof item === 'object' && item !== null && 'id' in item && typeof item.id === 'string'`
  return Array.isArray(value) && value.length === 0;
}

// Decision: after a reload, 'loading' becomes 'success' if weather exists, otherwise 'idle'.
export function normalizeAfterReload(locations: SavedLocation[]): SavedLocation[] {
  // TODO: map; only touch items with status 'loading'
  return locations;
}

// Lazy initializer for useReducer: useReducer(savedLocationsReducer, undefined, loadSavedLocations)
export function loadSavedLocations(): SavedLocation[] {
  return normalizeAfterReload(readLocalStorage(SAVED_LOCATIONS_KEY, [], isSavedLocationList));
}
