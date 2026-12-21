import type { Character, CharactersResponse } from './types';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const EMPTY_RESPONSE: CharactersResponse = {
  info: { count: 0, pages: 0, next: null, prev: null },
  results: [],
};

interface GetCharactersParams {
  page: number;
  search: string;
}

export async function getCharacters(
  { page, search }: GetCharactersParams,
  signal?: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({ page: String(page) });
  const name = search.trim();
  if (name) {
    params.set('name', name);
  }

  const response = await fetch(`${BASE_URL}?${params.toString()}`, { signal });

  // The API answers "nothing matched" with 404 — for search that is an empty result, not an error.
  if (response.status === 404 && name) {
    return EMPTY_RESPONSE;
  }
  if (!response.ok) {
    throw new ApiError(response.status, `Failed to load characters (HTTP ${response.status})`);
  }

  const data: CharactersResponse = await response.json();
  return data;
}

export async function getCharacter(id: number, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${BASE_URL}/${id}`, { signal });

  if (!response.ok) {
    throw new ApiError(response.status, `Failed to load character ${id} (HTTP ${response.status})`);
  }

  const data: Character = await response.json();
  return data;
}
