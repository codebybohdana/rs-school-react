import { renderHook, waitFor } from '@testing-library/react';
import { useWeatherSearch } from './useWeatherSearch';
import type { SearchQuery } from '../types/weather';

const fetchMock = vi.fn<typeof fetch>();

const query: SearchQuery = {
  city: 'Lviv',
  units: 'imperial',
};

const place = {
  name: 'Lviv',
  latitude: 49.84,
  longitude: 24.03,
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body));
}

describe('useWeatherSearch states', () => {
  it('stays idle without a search query', () => {
    const { result } = renderHook(() => useWeatherSearch(null));

    expect(result.current.status).toBe('idle');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns weather and normalizes Fahrenheit to Celsius', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ results: [place] })).mockResolvedValueOnce(
      jsonResponse({
        current: {
          temperature_2m: 212,
          weather_code: 3,
        },
      }),
    );

    const { result } = renderHook(() => useWeatherSearch(query));

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(result.current.result?.name).toBe('Lviv');
    expect(result.current.result?.units).toBe('imperial');
    expect(result.current.result?.weather.tempC).toBeCloseTo(100);
    expect(result.current.error).toBeNull();
  });

  it('reports an error when the city is not found', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    const { result } = renderHook(() => useWeatherSearch(query));

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(result.current.error).toContain('not found');
  });
});

describe('useWeatherSearch error handling and cleanup', () => {
  it('shows a readable network error', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const { result } = renderHook(() => useWeatherSearch(query));

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(result.current.error).toContain('Unable to connect');
  });

  it('handles invalid JSON responses', async () => {
    fetchMock.mockResolvedValueOnce(new Response('not json'));

    const { result } = renderHook(() => useWeatherSearch(query));

    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });

    expect(result.current.error).toContain('invalid response');
  });

  it('aborts the request on unmount', () => {
    fetchMock.mockReturnValueOnce(
      new Promise<Response>(() => {
        // Keep the request pending.
      }),
    );

    const { unmount } = renderHook(() => useWeatherSearch(query));

    const signal = fetchMock.mock.calls[0]?.[1]?.signal;

    expect(signal?.aborted).toBe(false);

    unmount();

    expect(signal?.aborted).toBe(true);
  });

  it('aborts the previous request when the query changes', async () => {
    fetchMock
      .mockReturnValueOnce(
        new Promise<Response>(() => {
          // Keep the previous request pending.
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ results: [place] }))
      .mockResolvedValueOnce(
        jsonResponse({
          current: {
            temperature_2m: 20,
            weather_code: 3,
          },
        }),
      );

    const initialQuery: SearchQuery = {
      city: 'Warsaw',
      units: 'metric',
    };

    const { result, rerender } = renderHook(({ search }) => useWeatherSearch(search), {
      initialProps: { search: initialQuery },
    });

    const oldSignal = fetchMock.mock.calls[0]?.[1]?.signal;

    rerender({ search: query });

    expect(oldSignal?.aborted).toBe(true);

    await waitFor(() => {
      expect(result.current.status).toBe('success');
    });

    expect(result.current.result?.name).toBe('Lviv');
  });
});
