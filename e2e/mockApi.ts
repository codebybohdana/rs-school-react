import type { Page, Route } from '@playwright/test';

// A fake Rick and Morty API for E2E: same URLs and response shapes as the real one,
// but fixed data, instant answers and no rate limit.

const NAMES = [
  'Rick Sanchez',
  'Morty Smith',
  'Summer Smith',
  'Beth Smith',
  'Jerry Smith',
  'Birdperson',
];
const PAGE_SIZE = 2;

const CHARACTERS = NAMES.map((name, index) => ({
  id: index + 1,
  name,
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  image: `https://rickandmortyapi.com/api/character/avatar/${index + 1}.jpeg`,
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
}));

const EMPTY_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>';

function json(route: Route, body: unknown, status = 200) {
  return route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
}

function handleList(route: Route, url: URL) {
  const page = Number(url.searchParams.get('page') ?? '1');
  const name = (url.searchParams.get('name') ?? '').toLowerCase();
  const matches = CHARACTERS.filter((character) => character.name.toLowerCase().includes(name));
  const pages = Math.ceil(matches.length / PAGE_SIZE);

  if (matches.length === 0 || page > pages) {
    return json(route, { error: 'There is nothing here' }, 404);
  }
  const results = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return json(route, {
    info: { count: matches.length, pages, next: null, prev: null },
    results,
  });
}

function handleDetails(route: Route, id: number) {
  const character = CHARACTERS.find((item) => item.id === id);
  return character ? json(route, character) : json(route, { error: 'Character not found' }, 404);
}

export async function mockApi(page: Page) {
  await page.route('https://rickandmortyapi.com/api/character**', (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.includes('/avatar/')) {
      return route.fulfill({ contentType: 'image/svg+xml', body: EMPTY_SVG });
    }
    const idMatch = /\/character\/(\d+)$/u.exec(url.pathname);
    return idMatch ? handleDetails(route, Number(idMatch[1])) : handleList(route, url);
  });
}
