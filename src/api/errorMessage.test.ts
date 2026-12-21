import { ApiError } from './characters';
import { errorMessage } from './errorMessage';

describe('errorMessage', () => {
  it('describes a server error answer', () => {
    expect(errorMessage(new ApiError(500, 'HTTP 500'))).toMatch(/server could not handle/iu);
  });

  it('describes a network failure (fetch rejects with TypeError)', () => {
    expect(errorMessage(new TypeError('Failed to fetch'))).toMatch(/could not reach the server/iu);
  });
});
