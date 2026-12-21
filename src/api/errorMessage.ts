import { ApiError } from './characters';

// Turns any thrown value into text for the user. Context-specific 404s are handled by the caller.
export function errorMessage(error: Error): string {
  if (error instanceof ApiError) {
    return 'The server could not handle the request. Please try again later.';
  }
  // fetch rejects with TypeError when the network is down — and also on a rate-limit (429)
  // response, because it has no CORS header, so the browser can't tell the two apart.
  return 'Could not reach the server. Check your connection or try again in a few seconds.';
}
