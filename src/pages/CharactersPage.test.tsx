import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeCharacter, makeListResponse } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/mockFetch';
import { renderApp } from '../test/renderApp';

const TOTAL_PAGES = 3;

// A tiny fake API: page N returns one character called "Character N" (or "<search> N").
function fakeServer() {
  return mockFetch((url) => {
    const page = Number(url.searchParams.get('page'));
    const name = url.searchParams.get('name');
    if (name === 'zzzz' || page > TOTAL_PAGES) {
      return jsonResponse({ error: 'There is nothing here' }, 404);
    }
    const label = name ?? 'Character';
    return jsonResponse(
      makeListResponse([makeCharacter({ id: page, name: `${label} ${page}` })], TOTAL_PAGES),
    );
  });
}

const location = () => screen.getByTestId('location').textContent;

describe('CharactersPage — list and URL normalization', () => {
  it('shows a loading indicator, then the list and pagination', async () => {
    fakeServer();
    renderApp('/?page=1');

    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Character 1' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 1 of 3');
  });

  it('adds ?page=1 to the URL when the page is missing', async () => {
    fakeServer();
    renderApp('/');

    await screen.findByRole('heading', { name: 'Character 1' });
    expect(location()).toBe('/?page=1');
  });

  it.each(['abc', '0', '-3', '1.5'])(
    'normalizes ?page=%s to page 1, keeping the search',
    async (bad) => {
      fakeServer();
      renderApp(`/?page=${bad}&search=rick`);

      expect(await screen.findByRole('heading', { name: 'rick 1' })).toBeInTheDocument();
      expect(location()).toBe('/?page=1&search=rick');
    },
  );
});

describe('CharactersPage — pagination', () => {
  it('loads the page that is in the URL', async () => {
    const fetchMock = fakeServer();
    renderApp('/?page=2');

    expect(await screen.findByRole('heading', { name: 'Character 2' })).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('page=2');
  });

  it('goes to the next and previous page and updates the URL', async () => {
    fakeServer();
    const user = userEvent.setup();
    renderApp('/?page=2');
    await screen.findByRole('heading', { name: 'Character 2' });

    await user.click(screen.getByRole('link', { name: 'Next' }));
    expect(await screen.findByRole('heading', { name: 'Character 3' })).toBeInTheDocument();
    expect(location()).toBe('/?page=3');
    // Last page: "Next" is not a link anymore.
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Previous' }));
    expect(await screen.findByRole('heading', { name: 'Character 2' })).toBeInTheDocument();
    expect(location()).toBe('/?page=2');
  });

  it('keeps the search in pagination links', async () => {
    fakeServer();
    renderApp('/?page=1&search=rick');

    await screen.findByRole('heading', { name: 'rick 1' });
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/?page=2&search=rick',
    );
    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
  });
});

describe('CharactersPage — errors', () => {
  it('shows "Page not found" for a page out of range, with a link to page 1', async () => {
    fakeServer();
    const user = userEvent.setup();
    renderApp('/?page=99&search=rick');

    expect(await screen.findByText('Page not found.')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Go to the first page' }));
    expect(await screen.findByRole('heading', { name: 'rick 1' })).toBeInTheDocument();
    expect(location()).toBe('/?page=1&search=rick');
  });

  it('shows a readable message when the network is down', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    renderApp('/?page=1');

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not reach the server/iu);
  });
});

describe('CharactersPage — search', () => {
  it('applies the search on submit and resets the page to 1', async () => {
    fakeServer();
    const user = userEvent.setup();
    renderApp('/?page=3');
    await screen.findByRole('heading', { name: 'Character 3' });

    await user.type(screen.getByLabelText('Search by name'), '  morty  ');
    // Typing alone changes nothing — the search is applied on submit.
    expect(location()).toBe('/?page=3');

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('heading', { name: 'morty 1' })).toBeInTheDocument();
    expect(location()).toBe('/?page=1&search=morty');
  });

  it('fills the field from the URL', async () => {
    fakeServer();
    renderApp('/?page=1&search=rick');

    await screen.findByRole('heading', { name: 'rick 1' });
    expect(screen.getByLabelText('Search by name')).toHaveValue('rick');
  });

  it('removes the search from the URL when the field is cleared', async () => {
    fakeServer();
    const user = userEvent.setup();
    renderApp('/?page=2&search=rick');
    await screen.findByRole('heading', { name: 'rick 2' });

    await user.clear(screen.getByLabelText('Search by name'));
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('heading', { name: 'Character 1' })).toBeInTheDocument();
    expect(location()).toBe('/?page=1');
  });

  it('shows "No characters found." when nothing matches', async () => {
    fakeServer();
    renderApp('/?page=1&search=zzzz');

    expect(await screen.findByText('No characters found.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
