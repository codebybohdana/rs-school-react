// Uncomment as soon as you write the first real test (unused imports fail lint/tsc):
// import { render, screen, waitFor } from '@testing-library/react';
// import userEvent from '@testing-library/user-event';
// import type { SavedLocation } from '../types/weather';
// import { SavedLocations } from './SavedLocations';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

// Hint: pass vi.fn() for every callback and render items with different statuses.

describe('SavedLocations', () => {
  it.todo('shows a message when the list is empty');
  it.todo('renders one item per saved location with its temperature');
  it.todo('calls onRemove with the item id');
  it.todo('calls onRefresh with the item id');
  it.todo('shows the error message for an item in error state');
});

describe('SavedLocationItem refetch effect', () => {
  it.todo('fetches weather when status is loading and calls onRefreshSuccess');
  it.todo('calls onRefreshError with a readable message on failure');
  it.todo('does not fetch when status is not loading');
  it.todo('aborts the request when the item is unmounted (removed)');
});
