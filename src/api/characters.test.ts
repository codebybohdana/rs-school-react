import { makeCharacter, makeListResponse } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/mockFetch';
import { ApiError, getCharacter, getCharacters } from './characters';

const NOTHING_HERE = { error: 'There is nothing here' };

// The API module on its own: which URL it requests and how it reads the server's answer.
describe('getCharacters', () => {
  it('requests the given page and a trimmed name', async () => {
    const fetchMock = mockFetch(() => jsonResponse(makeListResponse([makeCharacter()])));

    const data = await getCharacters({ page: 2, search: '  rick  ' });

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('name')).toBe('rick');
    expect(data.results[0]?.name).toBe('Rick Sanchez');
  });

  it('does not send a name for an empty search', async () => {
    const fetchMock = mockFetch(() => jsonResponse(makeListResponse([])));

    await getCharacters({ page: 1, search: '   ' });

    const url = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(url.searchParams.has('name')).toBe(false);
  });

  it('treats a 404 for a search on page 1 as "nothing found"', async () => {
    mockFetch(() => jsonResponse(NOTHING_HERE, 404));

    const data = await getCharacters({ page: 1, search: 'zzzz' });

    expect(data.results).toEqual([]);
    expect(data.info.pages).toBe(0);
  });

  it('throws ApiError(404) for a search page that does not exist', async () => {
    mockFetch(() => jsonResponse(NOTHING_HERE, 404));

    await expect(getCharacters({ page: 99, search: 'rick' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
    });
  });

  it('throws ApiError with the HTTP status for other failures', async () => {
    mockFetch(() => jsonResponse({}, 500));

    await expect(getCharacters({ page: 1, search: '' })).rejects.toBeInstanceOf(ApiError);
  });
});

describe('getCharacter', () => {
  it('requests a character by id', async () => {
    const fetchMock = mockFetch(() => jsonResponse(makeCharacter({ id: 7, name: 'Abradolf' })));

    const character = await getCharacter(7);

    expect(String(fetchMock.mock.calls[0]?.[0])).toMatch(/\/character\/7$/u);
    expect(character.name).toBe('Abradolf');
  });

  it('throws ApiError(404) for an unknown id', async () => {
    mockFetch(() => jsonResponse({ error: 'Character not found' }, 404));

    await expect(getCharacter(99999)).rejects.toMatchObject({ status: 404 });
  });
});
