import type { SavedLocation } from '../types/weather';
import {
  SAVED_LOCATIONS_KEY,
  isSavedLocationList,
  loadSavedLocations,
  normalizeAfterReload,
} from './savedLocationsStorage';

const lviv: SavedLocation = {
  id: '1',
  name: 'Lviv',
  latitude: 49.84,
  longitude: 24.03,
  units: 'metric',
  status: 'success',
  weather: {
    tempC: 20,
    code: 3,
    fetchedAt: 1000,
  },
};

afterEach(() => {
  localStorage.clear();
});

describe('isSavedLocationList', () => {
  it('accepts a valid saved location list', () => {
    expect(isSavedLocationList([lviv])).toBe(true);
    expect(isSavedLocationList([])).toBe(true);
  });

  it('rejects values that are not arrays', () => {
    expect(isSavedLocationList(null)).toBe(false);
    expect(isSavedLocationList({})).toBe(false);
  });

  it('rejects invalid locations', () => {
    expect(isSavedLocationList([{}])).toBe(false);
    expect(isSavedLocationList([null])).toBe(false);

    expect(isSavedLocationList([{ ...lviv, id: 1 }])).toBe(false);

    expect(isSavedLocationList([{ ...lviv, units: 'kelvin' }])).toBe(false);

    expect(isSavedLocationList([{ ...lviv, status: 'unknown' }])).toBe(false);
  });

  it('rejects invalid weather data', () => {
    expect(
      isSavedLocationList([
        {
          ...lviv,
          weather: {
            tempC: 'invalid',
            code: 3,
            fetchedAt: 1000,
          },
        },
      ]),
    ).toBe(false);
  });
});

describe('normalizeAfterReload', () => {
  it('changes loading to success when weather exists', () => {
    const locations: SavedLocation[] = [{ ...lviv, status: 'loading' }];

    const next = normalizeAfterReload(locations);

    expect(next[0]?.status).toBe('success');
    expect(next[0]?.weather).toEqual(lviv.weather);
    expect(locations[0]?.status).toBe('loading');
  });

  it('changes loading to idle when weather is missing', () => {
    const location: SavedLocation = {
      id: '2',
      name: 'Warsaw',
      latitude: 52.23,
      longitude: 21.01,
      units: 'metric',
      status: 'loading',
    };

    const next = normalizeAfterReload([location]);

    expect(next[0]?.status).toBe('idle');
  });

  it('keeps locations that are not loading unchanged', () => {
    const next = normalizeAfterReload([lviv]);

    expect(next[0]).toBe(lviv);
  });
});

describe('loadSavedLocations', () => {
  it('returns an empty list when storage is empty', () => {
    expect(loadSavedLocations()).toEqual([]);
  });

  it('restores saved locations from storage', () => {
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([lviv]));

    expect(loadSavedLocations()).toEqual([lviv]);
  });

  it('returns an empty list for corrupted JSON', () => {
    localStorage.setItem(SAVED_LOCATIONS_KEY, '{broken');

    expect(loadSavedLocations()).toEqual([]);
  });

  it('returns an empty list for invalid stored data', () => {
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([{ name: 'Lviv' }]));

    expect(loadSavedLocations()).toEqual([]);
  });

  it('normalizes loading status when restoring locations', () => {
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([{ ...lviv, status: 'loading' }]));

    expect(loadSavedLocations()[0]?.status).toBe('success');
  });
});
