import { useEffect } from 'react';

// Reads and validates a stored value. Used as the lazy initializer for useReducer/useState.
// `isValid` is a type guard: JSON.parse returns untyped data, and the guard proves the shape
// to TypeScript without `any` or `as`.
// `_key` / `_isValid`: the leading underscore only silences "unused parameter" errors while
// this is a stub — rename them to `key` / `isValid` when you implement the body.
export function readLocalStorage<T>(
  _key: string,
  fallback: T,
  _isValid: (value: unknown) => value is T,
): T {
  // TODO:
  // 1. const raw = localStorage.getItem(key); null → return fallback
  // 2. try { const parsed: unknown = JSON.parse(raw); return isValid(parsed) ? parsed : fallback; }
  //    catch → return fallback (corrupted JSON)
  return fallback;
}

// Writes `value` to localStorage whenever it changes.
export function useLocalStorage<T>(key: string, value: T): void {
  useEffect(() => {
    // TODO: localStorage.setItem(key, JSON.stringify(value));
    // Think: what if setItem throws (storage full / disabled)? Catch it so the app keeps working.
  }, [key, value]);
}
