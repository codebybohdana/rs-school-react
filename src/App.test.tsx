import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

function jsonResponse(body: unknown): Response {
  return new Response(JSON.stringify(body));
}

describe('App', () => {
  it('renders the starting heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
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

    pending.resolve?.(
      jsonResponse({
        results: [
          {
            name: 'Lviv',
            latitude: 49.84,
            longitude: 24.03,
          },
        ],
      }),
    );

    expect(await screen.findByRole('heading', { name: /lviv/iu })).toBeInTheDocument();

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
