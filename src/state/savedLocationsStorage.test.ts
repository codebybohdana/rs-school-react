// Uncomment as soon as you write the first real test (unused imports fail lint/tsc):
// import type { SavedLocation } from '../types/weather';
// import {
//   SAVED_LOCATIONS_KEY,
//   isSavedLocationList,
//   loadSavedLocations,
//   normalizeAfterReload,
// } from './savedLocationsStorage';

afterEach(() => {
  localStorage.clear();
});

describe('isSavedLocationList', () => {
  it.todo('accepts a valid list');
  it.todo('rejects non-arrays and items with a wrong shape');
});

describe('normalizeAfterReload', () => {
  it.todo('turns loading with weather into success');
  it.todo('turns loading without weather into idle');
  it.todo('leaves other statuses unchanged');
});

describe('loadSavedLocations', () => {
  it.todo('returns an empty list for corrupted JSON');
  it.todo('loads and normalizes stored locations');
});
