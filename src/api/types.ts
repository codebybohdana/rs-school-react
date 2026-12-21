export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';

// Only the fields the UI shows — not the full API response.
export interface Character {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  gender: string;
  image: string;
  origin: { name: string };
  location: { name: string };
}

export interface PageInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharactersResponse {
  info: PageInfo;
  results: Character[];
}
