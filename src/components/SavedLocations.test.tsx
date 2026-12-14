import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SavedLocation } from '../types/weather';
import { SavedLocations } from './SavedLocations';

const fetchMock = vi.fn<typeof fetch>();

const lviv: SavedLocation = {
  id: '1',
  name: 'Lviv',
  latitude: 49.84,
  longitude: 24.03,
  units: 'metric',
  status: 'success',
  weather: {
    tempC: 20,
    code: 3,
    fetchedAt: 1000,
  },
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function renderSavedLocations(locations: SavedLocation[]) {
  const onRemove = vi.fn();
  const onRefresh = vi.fn();
  const onRefreshSuccess = vi.fn();
  const onRefreshError = vi.fn();

  const view = render(
    <SavedLocations
      locations={locations}
      onRemove={onRemove}
      onRefresh={onRefresh}
      onRefreshSuccess={onRefreshSuccess}
      onRefreshError={onRefreshError}
    />,
  );

  return {
    ...view,
    onRemove,
    onRefresh,
    onRefreshSuccess,
    onRefreshError,
  };
}

describe('SavedLocations display', () => {
  it('shows a message when the list is empty', () => {
    renderSavedLocations([]);

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('displays saved location and temperature', () => {
    renderSavedLocations([lviv]);

    expect(screen.getByRole('heading', { name: 'Lviv' })).toBeInTheDocument();

    expect(screen.getByText('20°C')).toBeInTheDocument();
  });

  it('calls onRemove with the correct location id', async () => {
    const user = userEvent.setup();
    const { onRemove } = renderSavedLocations([lviv]);

    await user.click(screen.getByRole('button', { name: /remove lviv/iu }));

    expect(onRemove).toHaveBeenCalledWith('1');
  });

  it('calls onRefresh with the correct location id', async () => {
    const user = userEvent.setup();
    const { onRefresh } = renderSavedLocations([lviv]);

    await user.click(screen.getByRole('button', { name: /refresh lviv/iu }));

    expect(onRefresh).toHaveBeenCalledWith('1');
  });
});

describe('SavedLocations statuses', () => {
  it('shows loading and disables the refresh button', () => {
    fetchMock.mockReturnValueOnce(
      new Promise<Response>(() => {
        // Keep the request pending.
      }),
    );

    renderSavedLocations([{ ...lviv, status: 'loading' }]);

    expect(screen.getByRole('status')).toHaveTextContent('Updating weather');

    expect(screen.getByRole('button', { name: /refresh lviv/iu })).toBeDisabled();
  });

  it('shows an error and preserves old weather', () => {
    renderSavedLocations([
      {
        ...lviv,
        status: 'error',
        error: 'Network error',
      },
    ]);

    expect(screen.getByRole('alert')).toHaveTextContent('Network error');

    expect(screen.getByText('20°C')).toBeInTheDocument();
  });
});

describe('SavedLocations refetch', () => {
  it('fetches updated weather and calls onRefreshSuccess', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          current: {
            temperature_2m: 77,
            weather_code: 3,
          },
        }),
      ),
    );

    const { onRefreshSuccess } = renderSavedLocations([
      {
        ...lviv,
        units: 'imperial',
        status: 'loading',
      },
    ]);

    await waitFor(() => {
      expect(onRefreshSuccess).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({
          tempC: 25,
          code: 3,
          fetchedAt: expect.any(Number),
        }),
      );
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('calls onRefreshError when the request fails', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const { onRefreshError } = renderSavedLocations([{ ...lviv, status: 'loading' }]);

    await waitFor(() => {
      expect(onRefreshError).toHaveBeenCalledWith(
        '1',
        expect.stringContaining('Unable to connect'),
      );
    });
  });

  it('aborts the request when the component unmounts', () => {
    fetchMock.mockReturnValueOnce(
      new Promise<Response>(() => {
        // Keep the request pending.
      }),
    );

    const { unmount } = renderSavedLocations([{ ...lviv, status: 'loading' }]);

    const signal = fetchMock.mock.calls[0]?.[1]?.signal;

    expect(signal?.aborted).toBe(false);

    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
