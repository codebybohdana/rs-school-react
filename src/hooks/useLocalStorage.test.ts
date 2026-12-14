// Uncomment as soon as you write the first real test (unused imports fail lint/tsc):
// import { renderHook } from '@testing-library/react';
// import { readLocalStorage, useLocalStorage } from './useLocalStorage';

// jsdom provides a real in-memory localStorage — no mock needed.
afterEach(() => {
  localStorage.clear();
});

describe('readLocalStorage', () => {
  it.todo('returns the fallback when the key is missing');
  it.todo('returns the stored value when it passes validation');
  it.todo('returns the fallback for corrupted JSON');
  it.todo('returns the fallback when the stored shape is invalid');
});

describe('useLocalStorage', () => {
  it.todo('writes the value on mount');
  it.todo('writes the new value after rerender');
  // Hint: renderHook(({ value }) => useLocalStorage('key', value), { initialProps: { value: 1 } })
  //       then rerender({ value: 2 }) and check localStorage.getItem('key')
});
