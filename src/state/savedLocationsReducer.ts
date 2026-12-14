import type { SavedLocation, WeatherData } from '../types/weather';

export type SavedLocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refreshStart'; id: string }
  | { type: 'refreshSuccess'; id: string; weather: WeatherData }
  | { type: 'refreshError'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add': {
      const exists = state.some(
        (location) =>
          location.latitude === action.location.latitude &&
          location.longitude === action.location.longitude &&
          location.units === action.location.units,
      );

      return exists ? state : [...state, action.location];
    }

    case 'remove':
      return state.filter((location) => location.id !== action.id);

    case 'refreshStart':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );

    case 'refreshSuccess':
      return state.map((location) =>
        location.id === action.id
          ? {
              ...location,
              weather: action.weather,
              status: 'success',
              error: undefined,
            }
          : location,
      );

    case 'refreshError':
      return state.map((location) =>
        location.id === action.id
          ? {
              ...location,
              status: 'error',
              error: action.error,
            }
          : location,
      );

    default:
      return state;
  }
}
