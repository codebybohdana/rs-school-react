import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeCharacter, makeListResponse } from '../test/fixtures';
import { jsonResponse, mockFetch } from '../test/mockFetch';
import { renderApp } from '../test/renderApp';

const rick = makeCharacter({ id: 1, name: 'Rick Sanchez' });
const morty = makeCharacter({
  id: 2,
  name: 'Morty Smith',
  gender: 'Male',
  origin: { name: 'unknown' },
  location: { name: 'Earth (Replacement Dimension)' },
});

// Fake API: the list returns Rick and Morty; /character/:id returns one of them, 404 otherwise.
// `detailStatus` lets a test make the details endpoint fail.
function fakeServer(detailStatus = 200) {
  return mockFetch((url) => {
    const match = /\/character\/(\d+)$/u.exec(url.pathname);
    if (!match) {
      return jsonResponse(makeListResponse([rick, morty], 2));
    }
    const found = [rick, morty].find((character) => character.id === Number(match[1]));
    if (detailStatus !== 200) {
      return jsonResponse({}, detailStatus);
    }
    return found ? jsonResponse(found) : jsonResponse({ error: 'Character not found' }, 404);
  });
}

const location = () => screen.getByTestId('location').textContent;
const detailRequests = (fetchMock: ReturnType<typeof fakeServer>) =>
  fetchMock.mock.calls.filter(([input]) => /\/character\/[^/?]+$/u.test(String(input)));

describe('CharacterDetails — opening via Outlet', () => {
  it('shows nothing selected on first load', async () => {
    fakeServer();
    renderApp('/?page=1');

    await screen.findByRole('heading', { name: 'Rick Sanchez' });
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });

  it('opens details beside the list, keeping page and search in the URL', async () => {
    fakeServer();
    const user = userEvent.setup();
    renderApp('/?page=2&search=smith');
    await screen.findByRole('heading', { name: 'Morty Smith' });

    await user.click(screen.getByRole('link', { name: /morty smith/iu }));

    const details = screen.getByRole('complementary');
    expect(
      await within(details).findByRole('heading', { name: 'Morty Smith' }),
    ).toBeInTheDocument();
    expect(
      within(details).getByText('Location: Earth (Replacement Dimension)'),
    ).toBeInTheDocument();
    expect(location()).toBe('/character/2?page=2&search=smith');
    // The list is still on screen.
    expect(screen.getByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });
});

describe('CharacterDetails — loading', () => {
  it('shows a loading indicator while details load', async () => {
    // Hold the details response "in flight" until the test releases it.
    let release: (() => void) | undefined;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    mockFetch(async (url) => {
      if (url.pathname.endsWith('/character/1')) {
        await pending;
        return jsonResponse(rick);
      }
      return jsonResponse(makeListResponse([rick, morty], 2));
    });
    renderApp('/character/1?page=1');

    const details = screen.getByRole('complementary');
    expect(within(details).getByText('Loading...')).toBeInTheDocument();

    release?.();
    expect(
      await within(details).findByRole('heading', { name: 'Rick Sanchez' }),
    ).toBeInTheDocument();
    expect(within(details).queryByText('Loading...')).not.toBeInTheDocument();
  });
});

describe('CharacterDetails — closing', () => {
  it('closes details and returns to the list with the same params', async () => {
    fakeServer();
    const user = userEvent.setup();
    renderApp('/character/1?page=2&search=smith');
    const details = screen.getByRole('complementary');
    await within(details).findByRole('heading', { name: 'Rick Sanchez' });

    await user.click(within(details).getByRole('link', { name: 'Close' }));

    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(location()).toBe('/?page=2&search=smith');
  });

  it('closes details when the page changes', async () => {
    fakeServer();
    const user = userEvent.setup();
    renderApp('/character/1?page=1');
    await within(screen.getByRole('complementary')).findByRole('heading', { name: 'Rick Sanchez' });

    await user.click(screen.getByRole('link', { name: 'Next' }));

    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(location()).toBe('/?page=2');
  });
});

describe('CharacterDetails — invalid ids and errors', () => {
  it.each(['abc', '0', '-1', '1.5'])(
    'shows "Character not found" for id "%s" without calling the API',
    async (badId) => {
      const fetchMock = fakeServer();
      renderApp(`/character/${badId}?page=1`);

      const details = screen.getByRole('complementary');
      expect(within(details).getByRole('alert')).toHaveTextContent('Character not found');
      await screen.findByRole('heading', { name: 'Rick Sanchez' });
      expect(detailRequests(fetchMock)).toHaveLength(0);
    },
  );

  it('shows "Character not found" when the API has no such character', async () => {
    fakeServer();
    renderApp('/character/99999?page=1');

    const details = screen.getByRole('complementary');
    expect(await within(details).findByRole('alert')).toHaveTextContent('Character not found');
  });

  it('shows a readable message when the server fails', async () => {
    fakeServer(500);
    renderApp('/character/1?page=1');

    const details = screen.getByRole('complementary');
    expect(await within(details).findByRole('alert')).toHaveTextContent(
      /server could not handle/iu,
    );
    expect(within(details).getByRole('link', { name: 'Close' })).toBeInTheDocument();
  });
});
