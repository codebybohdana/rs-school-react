import type { SavedLocation } from '../types/weather';
import { savedLocationsReducer } from './savedLocationsReducer';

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

describe('savedLocationsReducer collection', () => {
  it('adds a location without mutating state', () => {
    const state: SavedLocation[] = [];

    const next = savedLocationsReducer(state, {
      type: 'add',
      location: lviv,
    });

    expect(next).toEqual([lviv]);
    expect(next).not.toBe(state);
    expect(state).toEqual([]);
  });

  it('does not add duplicate locations', () => {
    const state = [lviv];

    const next = savedLocationsReducer(state, {
      type: 'add',
      location: { ...lviv, id: '2' },
    });

    expect(next).toBe(state);
    expect(next).toHaveLength(1);
  });

  it('allows the same location with different units', () => {
    const next = savedLocationsReducer([lviv], {
      type: 'add',
      location: {
        ...lviv,
        id: '2',
        units: 'imperial',
      },
    });

    expect(next).toHaveLength(2);
  });

  it('removes a location by id', () => {
    const next = savedLocationsReducer([lviv], {
      type: 'remove',
      id: lviv.id,
    });

    expect(next).toEqual([]);
  });
});

describe('savedLocationsReducer refresh', () => {
  it('sets loading status when refresh starts', () => {
    const next = savedLocationsReducer([lviv], {
      type: 'refreshStart',
      id: lviv.id,
    });

    expect(next[0]?.status).toBe('loading');
    expect(next[0]?.weather).toEqual(lviv.weather);
  });

  it('updates weather after a successful refresh', () => {
    const weather = {
      tempC: 25,
      code: 1,
      fetchedAt: 2000,
    };

    const next = savedLocationsReducer([lviv], {
      type: 'refreshSuccess',
      id: lviv.id,
      weather,
    });

    expect(next[0]?.status).toBe('success');
    expect(next[0]?.weather).toEqual(weather);
    expect(next[0]?.error).toBeUndefined();
  });

  it('preserves previous weather when refresh fails', () => {
    const next = savedLocationsReducer([lviv], {
      type: 'refreshError',
      id: lviv.id,
      error: 'Network error',
    });

    expect(next[0]?.status).toBe('error');
    expect(next[0]?.error).toBe('Network error');
    expect(next[0]?.weather).toEqual(lviv.weather);
    expect(lviv.status).toBe('success');
  });

  it('does not update unrelated locations', () => {
    const next = savedLocationsReducer([lviv], {
      type: 'refreshStart',
      id: 'unknown',
    });

    expect(next).toEqual([lviv]);
    expect(next[0]).toBe(lviv);
  });
});
