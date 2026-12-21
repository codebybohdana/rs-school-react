// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';

// Undo every vi.spyOn (e.g. the mocked fetch) after each test, so tests don't leak into each other.
afterEach(() => {
  vi.restoreAllMocks();
});
