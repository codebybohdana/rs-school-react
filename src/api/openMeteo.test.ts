import { fetchCurrentWeather, geocodeCity } from './openMeteo';

const fetchMock = vi.fn<typeof fetch>();

const place = {
  name: 'Lviv',
  latitude: 49.84,
  longitude: 24.03,
};

const weather = {
  temperature_2m: 20,
  weather_code: 3,
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

describe('geocodeCity', () => {
  it('returns the first matching location', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ results: [place] }));

    await expect(geocodeCity('Lviv')).resolves.toEqual(place);
  });

  it('builds the correct geocoding URL', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ results: [place] }));

    await geocodeCity('Lviv');

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));

    expect(url.searchParams.get('name')).toBe('Lviv');
    expect(url.searchParams.get('count')).toBe('1');
  });

  it('throws an error when the city is not found', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    await expect(geocodeCity('Nowhere')).rejects.toThrow('City "Nowhere" not found');
  });

  it('handles geocoding HTTP errors', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 500));

    await expect(geocodeCity('Lviv')).rejects.toThrow('HTTP 500');
  });
});

describe('fetchCurrentWeather', () => {
  it('returns current weather data', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ current: weather }));

    await expect(fetchCurrentWeather(49.84, 24.03, 'metric')).resolves.toEqual(weather);
  });

  it('requests the selected temperature units', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ current: weather }))
      .mockResolvedValueOnce(jsonResponse({ current: weather }));

    await fetchCurrentWeather(49.84, 24.03, 'metric');
    await fetchCurrentWeather(49.84, 24.03, 'imperial');

    const metricUrl = new URL(String(fetchMock.mock.calls[0]?.[0]));

    const imperialUrl = new URL(String(fetchMock.mock.calls[1]?.[0]));

    expect(metricUrl.searchParams.get('temperature_unit')).toBe('celsius');
    expect(imperialUrl.searchParams.get('temperature_unit')).toBe('fahrenheit');
  });

  it('handles weather service HTTP errors', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 503));

    await expect(fetchCurrentWeather(49.84, 24.03, 'metric')).rejects.toThrow('HTTP 503');
  });

  it('passes AbortSignal to fetch', async () => {
    const controller = new AbortController();

    fetchMock.mockResolvedValueOnce(jsonResponse({ current: weather }));

    await fetchCurrentWeather(49.84, 24.03, 'metric', controller.signal);

    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(controller.signal);
  });
});
