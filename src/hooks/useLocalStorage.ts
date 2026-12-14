import { useEffect } from 'react';

export function readLocalStorage<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): T {
  try {
    const raw = localStorage.getItem(key);

    if (raw === null) {
      return fallback;
    }

    const parsed: unknown = JSON.parse(raw);

    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, value: T): void {
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage may be unavailable or full.
    }
  }, [key, value]);
}
