import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { SAVED_LOCATIONS_KEY } from './state/savedLocationsStorage';
import type { SavedLocation } from './types/weather';

const fetchMock = vi.fn<typeof fetch>();

const place = {
  name: 'Lviv',
  latitude: 49.84,
  longitude: 24.03,
};

const lviv: SavedLocation = {
  ...place,
  id: '1',
  units: 'metric',
  status: 'success',
  weather: {
    tempC: 20,
    code: 3,
    fetchedAt: 1000,
  },
};

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  localStorage.clear();
});

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body));
}

function mockWeatherSearch() {
  fetchMock.mockResolvedValueOnce(jsonResponse({ results: [place] })).mockResolvedValueOnce(
    jsonResponse({
      current: {
        temperature_2m: 20,
        weather_code: 3,
      },
    }),
  );
}

describe('App weather search', () => {
  it('renders the starting heading', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', {
        name: /weather dashboard/iu,
      }),
    ).toBeInTheDocument();
  });

  it('shows loading and then displays weather', async () => {
    const pending: {
      resolve?: (response: Response) => void;
    } = {};

    fetchMock
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            pending.resolve = resolve;
          }),
      )
      .mockResolvedValueOnce(
        jsonResponse({
          current: {
            temperature_2m: 20,
            weather_code: 3,
          },
        }),
      );

    const user = userEvent.setup();

    render(<App />);

    await user.type(screen.getByLabelText(/city/iu), 'Lviv');

    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(screen.getByRole('status')).toHaveTextContent('Loading weather');

    pending.resolve?.(jsonResponse({ results: [place] }));

    expect(await screen.findByRole('heading', { name: 'Lviv' })).toBeInTheDocument();

    expect(screen.getByText('20°C')).toBeInTheDocument();
  });

  it('displays an error when the city is not found', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({}));

    const user = userEvent.setup();

    render(<App />);

    await user.type(screen.getByLabelText(/city/iu), 'Nowhere');

    await user.click(screen.getByRole('button', { name: /search/iu }));

    expect(await screen.findByRole('alert')).toHaveTextContent('not found');
  });
});

describe('App saved locations', () => {
  it('saves and removes locations without creating duplicates', async () => {
    mockWeatherSearch();

    const user = userEvent.setup();

    render(<App />);

    await user.type(screen.getByLabelText(/city/iu), 'Lviv');

    await user.click(screen.getByRole('button', { name: /search/iu }));

    const saveButton = await screen.findByRole('button', {
      name: 'Save',
    });

    await user.click(saveButton);

    const savedSection = screen.getByRole('region', {
      name: /saved locations/iu,
    });

    expect(
      within(savedSection).getByRole('heading', {
        name: 'Lviv',
      }),
    ).toBeInTheDocument();

    await user.click(saveButton);

    expect(within(savedSection).getAllByRole('listitem')).toHaveLength(1);

    const stored: unknown = JSON.parse(localStorage.getItem(SAVED_LOCATIONS_KEY) ?? 'null');

    expect(stored).toEqual([
      expect.objectContaining({
        name: 'Lviv',
        units: 'metric',
        status: 'success',
      }),
    ]);

    await user.click(
      within(savedSection).getByRole('button', {
        name: /remove lviv/iu,
      }),
    );

    expect(within(savedSection).getByText('No saved locations yet.')).toBeInTheDocument();

    expect(localStorage.getItem(SAVED_LOCATIONS_KEY)).toBe('[]');
  });

  it('restores saved locations from localStorage', () => {
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([lviv]));

    render(<App />);

    const savedSection = screen.getByRole('region', {
      name: /saved locations/iu,
    });

    expect(
      within(savedSection).getByRole('heading', {
        name: 'Lviv',
      }),
    ).toBeInTheDocument();

    expect(within(savedSection).getByText('20°C')).toBeInTheDocument();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
