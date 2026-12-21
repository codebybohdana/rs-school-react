import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeCharacter, makeListResponse } from './test/fixtures';
import { jsonResponse, mockFetch } from './test/mockFetch';
import { renderApp } from './test/renderApp';

// Routing: which page renders for which URL, inside the shared Layout.
describe('App routing', () => {
  beforeEach(() => {
    mockFetch(() => jsonResponse(makeListResponse([makeCharacter()])));
  });

  it('renders the layout heading and the character list on "/"', async () => {
    renderApp('/');

    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });

  it('renders the 404 page for an unknown route', () => {
    renderApp('/some/unknown/page');

    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /back/iu })).toHaveAttribute('href', '/');
  });

  it('renders the About page with a link to the course', () => {
    renderApp('/about');

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /rs school react course/iu })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('navigates between pages with the nav links and marks the active one', async () => {
    const user = userEvent.setup();
    renderApp('/');

    await user.click(screen.getByRole('link', { name: 'About' }));

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'About' })).toHaveClass('active');
    expect(screen.getByRole('link', { name: 'Characters' })).not.toHaveClass('active');

    await user.click(screen.getByRole('link', { name: 'Characters' }));

    expect(await screen.findByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });
});
