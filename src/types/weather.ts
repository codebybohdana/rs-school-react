export type Units = 'metric' | 'imperial';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: {
    tempC: number;
    code: number;
    fetchedAt: number;
  };
  status: Status;
  error?: string;
}

export interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeoResult[];
}

export interface CurrentWeather {
  temperature_2m: number;
  weather_code: number;
}

export interface ForecastResponse {
  current: CurrentWeather;
}

export interface SearchQuery {
  city: string;
  units: Units;
}

export interface SearchResult {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: {
    tempC: number;
    code: number;
    fetchedAt: number;
  };
}
