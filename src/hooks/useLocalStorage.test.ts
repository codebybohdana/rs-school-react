import { renderHook } from '@testing-library/react';
import { readLocalStorage, useLocalStorage } from './useLocalStorage';

const KEY = 'test-storage';

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('readLocalStorage', () => {
  it('returns fallback when the key is missing', () => {
    expect(readLocalStorage(KEY, 'default', isString)).toBe('default');
  });

  it('returns a valid stored value', () => {
    localStorage.setItem(KEY, JSON.stringify('saved'));

    expect(readLocalStorage(KEY, 'default', isString)).toBe('saved');
  });

  it('returns fallback for invalid JSON', () => {
    localStorage.setItem(KEY, '{broken');

    expect(readLocalStorage(KEY, 'default', isString)).toBe('default');
  });

  it('returns fallback for an invalid value type', () => {
    localStorage.setItem(KEY, JSON.stringify(123));

    expect(readLocalStorage(KEY, 'default', isString)).toBe('default');
  });

  it('returns fallback when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    expect(readLocalStorage(KEY, 'default', isString)).toBe('default');
  });
});

describe('useLocalStorage', () => {
  it('writes the initial value to storage', () => {
    renderHook(() => useLocalStorage(KEY, 'Warsaw'));

    expect(localStorage.getItem(KEY)).toBe(JSON.stringify('Warsaw'));
  });

  it('updates storage when the value changes', () => {
    const { rerender } = renderHook(({ value }) => useLocalStorage(KEY, value), {
      initialProps: { value: 'Warsaw' },
    });

    rerender({ value: 'London' });

    expect(localStorage.getItem(KEY)).toBe(JSON.stringify('London'));
  });

  it('does not crash when writing to storage fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is full');
    });

    expect(() => {
      renderHook(() => useLocalStorage(KEY, 'Warsaw'));
    }).not.toThrow();
  });
});
