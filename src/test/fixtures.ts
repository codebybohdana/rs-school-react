import type { Character, CharactersResponse } from '../api/types';

// Small, predictable test data instead of real API responses.
export function makeCharacter(overrides: Partial<Character> = {}): Character {
  return {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    gender: 'Male',
    image: 'https://example.com/1.jpeg',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
    ...overrides,
  };
}

export function makeListResponse(results: Character[], pages = 1): CharactersResponse {
  return {
    info: { count: results.length, pages, next: null, prev: null },
    results,
  };
}
