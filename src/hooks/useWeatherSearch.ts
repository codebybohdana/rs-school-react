import { useEffect, useState } from 'react';
import { fetchCurrentWeather, geocodeCity } from '../api/openMeteo';
import type { SearchQuery, SearchResult, Status } from '../types/weather';
import { toCelsius } from '../utils/temperature';

interface SearchState {
  status: Status;
  result: SearchResult | null;
  error: string | null;
}

const INITIAL_STATE: SearchState = {
  status: 'idle',
  result: null,
  error: null,
};

export function getErrorMessage(error: unknown): string {
  if (error instanceof SyntaxError) {
    return 'The weather service returned an invalid response. Please try again.';
  }

  if (error instanceof TypeError) {
    return 'Unable to connect. Please check your internet connection.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}

export function useWeatherSearch(query: SearchQuery | null): SearchState {
  const [state, setState] = useState<SearchState>(INITIAL_STATE);

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();

    async function load(currentQuery: SearchQuery) {
      setState({
        status: 'loading',
        result: null,
        error: null,
      });

      try {
        const place = await geocodeCity(currentQuery.city, controller.signal);

        if (controller.signal.aborted) return;

        const current = await fetchCurrentWeather(
          place.latitude,
          place.longitude,
          currentQuery.units,
          controller.signal,
        );

        if (controller.signal.aborted) return;

        const result: SearchResult = {
          name: place.name,
          latitude: place.latitude,
          longitude: place.longitude,
          units: currentQuery.units,
          weather: {
            tempC: toCelsius(current.temperature_2m, currentQuery.units),
            code: current.weather_code,
            fetchedAt: Date.now(),
          },
        };

        setState({
          status: 'success',
          result,
          error: null,
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }

        setState({
          status: 'error',
          result: null,
          error: getErrorMessage(error),
        });
      }
    }

    void load(query);

    return () => {
      controller.abort();
    };
  }, [query]);

  return query ? state : INITIAL_STATE;
}
