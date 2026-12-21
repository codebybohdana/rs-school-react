// Network is mocked at the `fetch` level, so our own API code (URL building, response.ok,
// 404 handling) runs for real in every test — only the server is fake.

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// `handler` gets the requested URL and returns the fake server's answer.
export function mockFetch(handler: (url: URL) => Response | Promise<Response>) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    const url = input instanceof Request ? input.url : String(input);
    return Promise.resolve(handler(new URL(url)));
  });
}
