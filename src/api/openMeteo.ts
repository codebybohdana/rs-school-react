import type {
  GeoResult,
  GeocodingResponse,
  CurrentWeather,
  ForecastResponse,
  Units,
} from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export async function geocodeCity(city: string, signal?: AbortSignal): Promise<GeoResult> {
  const params = new URLSearchParams({
    name: city,
    count: '1',
  });

  const response = await fetch(`${GEOCODING_URL}?${params}`, { signal });

  if (!response.ok) {
    throw new Error(`Location service unavailable (HTTP ${response.status})`);
  }

  const data: GeocodingResponse = await response.json();

  const result = data.results?.[0];

  if (!result) {
    throw new Error(`City "${city}" not found`);
  }

  return result;
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<CurrentWeather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
  });

  const response = await fetch(`${FORECAST_URL}?${params}`, { signal });

  if (!response.ok) {
    throw new Error(`Weather service unavailable (HTTP ${response.status})`);
  }

  const data: ForecastResponse = await response.json();

  return data.current;
}
