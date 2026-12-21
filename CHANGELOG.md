# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Requirements analysis & plan

- **Did:** Read `docs/TASK.md`, the mentor-review checklist and the starter repo; agreed on a 9-stage plan (router + layout → API → list/pagination → search → master-detail → edge cases → unit tests → E2E → deploy).
- **Options considered:** —
- **Decision & justification:** Student chose to work stage by stage with a commit after each stage.
- **Concepts explained:** client-side routing / SPA, History API (overview).
- **TODO:** —

## 2026-12-21 — Router choice, mode, API, URL schema

- **Did:** No code yet — architectural decisions only.
- **Options considered:** React Router vs TanStack Router (criteria: nested layouts / params / search params API, data-loading model, search-param typing, learning cost, pairing with later state/query libraries); React Router declarative vs data mode; URL schema query params vs path params. Reading: `docs/router.md` → Getting Started, API Reference, Installation Declarative Mode; TanStack Router overview.
- **Decision & justification:**
  - Router: **React Router, Declarative Mode** — "its functionality is enough for this task, and loading data via `useEffect` lets me reinforce what I learned in Task 1."
  - API: **Rick and Morty API**.
  - URL schema: **page and search in query params, character ID in a path param** — "state is restored after reload, links can be shared, and browser history works."
- **Concepts explained:** URL as the source of truth vs component state.
- **TODO:** Exact detail path and how `?page`/`?search` are preserved when opening/closing details — decide at stage 5.

## 2026-12-21 — Stage 1: router, layout with Outlet, nav, About, 404

- **Did:** Installed `react-router` v8; `BrowserRouter` in `main.tsx`; `<Routes>` tree in `App.tsx` (layout route `/` → index `CharactersPage` placeholder, `about`, `*`); `Layout` with header, `NavLink` nav and `<Outlet />`; smoke test wrapped in `MemoryRouter`. Student wrote `AboutPage` (author + course link via `<a href>`) and `NotFoundPage` (message + `Link` back to `/`). Checked: lint, format (auto-fixed quotes/indent in the two pages), unit tests, build, E2E smoke all pass; manual navigation check done by student.
- **Options considered:** follows the logged decision (React Router, declarative mode).
- **Decision & justification:** Implements the logged router decision. Wiring detail proposed by the coach and explained: `BrowserRouter` lives in `main.tsx`, not inside `App`, so tests can wrap `App` in `MemoryRouter`.
- **Concepts explained:** layout route, `Outlet`, index route, `*` catch-all, `NavLink` vs `Link`, `end` prop, `BrowserRouter` vs `MemoryRouter`.
- **TODO:** Student still to answer the explain-back questions (`<a href>` vs `Link`; role of `<Outlet />`).

## 2026-12-21 — Stage 2: API module & types

- **Did:** Added `src/api/types.ts` (`Character`, `CharacterStatus` union, `PageInfo`, `CharactersResponse`) and `src/api/characters.ts` (`getCharacters({ page, search }, signal)`, `getCharacter(id, signal)`, `ApiError` with HTTP status). Search 404 → empty result; other non-OK responses → `ApiError`.
- **Options considered:** (A) separate API module vs `fetch` inside components — criteria: mocking in unit tests, reuse between list and detail, component readability. (B) empty search 404 as empty result vs thrown error — criteria: what the user sees, distinguishing "nothing found" from server/network failure. (C) only used fields vs full response shape; `status` as union vs `string` — criteria: honest types, effort, unexpected API values. Reading: Rick and Morty API docs (Info and Pagination, Character, Filter); MDN Using Fetch → checking `response.ok`.
- **Decision & justification:**
  - A: **separate API module** — "separates UI from request logic, reusable, testable."
  - B: **empty search → empty result**; server/network errors, unknown ID and invalid pagination handled according to their context.
  - C: **only needed fields; `status` as a union type.**
  - Cancellation: request functions accept an **`AbortSignal`** (student's answer).
- **Concepts explained:** `interface`, union types, generics (`Promise<T>`), `fetch` does not throw on 404/500 (`response.ok`), `URLSearchParams`, `AbortSignal`, the `response.json()` trust boundary.
- **TODO:** Student owns Git operations. Unit tests for the API module come in stage 7.
- **Explain-back (student):** "`fetch` doesn't reject on 404 because the server did respond — HTTP errors are checked via `response.ok` / `response.status`." "Aborting rejects the pending `fetch` with `AbortError`; we ignore it because cancelling a stale request is normal behavior."

## 2026-12-21 — Note: CI failure on `7de309c`

- **Did:** Reproduced the CI steps locally. Root cause: `pnpm coverage` fails the thresholds (statements 11.53% < 80%) — new API module and pages have no tests yet. All other steps pass.
- **Options considered:** write tests per stage vs all tests at stage 7 (CI red until then). Lowering thresholds is not an option (task requirement).
- **Decision & justification:** **All unit tests at stage 7; coverage thresholds stay unchanged** (student). CI `coverage` step is expected to stay red until then.

## 2026-12-21 — Stage 3: character list + URL-synced pagination

- **Did:** `useCharacters` hook (one `useState` holding the finished result + the request key it belongs to; `loading` is derived during render when the key doesn't match — first version set `loading` inside the effect and was rejected by Oxlint `react/set-state-in-effect`; discriminated union loading / success / error; `AbortController` cleanup); `CharactersPage` reads `page` and `search` from `useSearchParams` and adds `?page=1` with `replace` when missing; `CharacterList`; `Pagination` built from `Link`s that keep the other query params. Student writes `CharacterCard`.
- **Options considered:** D1 page derived from `searchParams` vs mirrored in `useState`; D2 missing `?page` → add with `replace` vs push vs leave URL alone; D3 several `useState` vs `useReducer` vs custom hook; D4 `Link` vs `button` + `setSearchParams` for pagination. Criteria: Back/Forward behavior, single source of truth, impossible states, new-tab / screen-reader semantics, preserving `?search`. Reading: `docs/router.md` → URL values, useSearchParams, Link, Navigating; useNavigate `replace`.
- **Decision & justification:**
  - D1: **derive the page from `searchParams`** — "so the URL stays the single source of truth."
  - D2: **`replace: true` for the default `page=1`** — "to avoid an extra history entry; normal page changes stay in history."
  - D3: **custom hook `useCharacters` with `useState` inside** — "separates API logic from UI and avoids contradictory request states."
  - D4: **`Link` for pagination, preserving other query params.**
  - Structure (student): `CharactersPage`, `useCharacters`, `CharacterList`, `CharacterCard`, `Pagination`.
- **Concepts explained:** `useSearchParams`, derived state, `useEffect` dependencies + cleanup, discriminated union state, `replace` navigation.
- **TODO:** Invalid `page` values (`abc`, `0`, `-3`, `999`) — stage 6 (currently fall back to page 1 for the request without fixing the URL). The smoke unit test now renders `CharactersPage`, which calls the real API — network must be mocked at stage 7.
- **Student's part:** wrote `CharacterCard` (typed props interface, image with `alt={character.name}`, name, status, species). Checks: lint, format (auto-fixed double quotes), build, unit test all pass.
- **Explain-back (student) — keys:** "`character.id` is a stable identifier; an index may point to a different character after a page change, so React could keep a component's state for the wrong item."

## 2026-12-21 — Stage 4: search reflected in the URL

- **Did:** `SearchForm` component (local `useState` for the typed text, submit calls `onSearch`); `CharactersPage` renders it with `key={search}` so the field re-syncs from the URL on Back/Forward/direct link. Student writes `handleSearch` (one `setSearchParams` call: set/delete `search`, reset `page` to 1).
- **Options considered:** E1 apply search on submit vs every keystroke vs debounce — criteria: API requests while typing, history entries, extra code. E2 input reads `?search` directly vs local `useState` + applied value in URL — criteria: single source of truth, "typing" vs "applied" search, field value on Back / shared link. Reading: `docs/router.md` → useSearchParams; react.dev → Reacting to input with state.
- **Decision & justification:**
  - E1: **search on submit** — "avoids extra API requests and history entries."
  - E2: **local `useState` for the text being typed; the confirmed search lives in the URL.**
  - On submit, `search` is set and `page` reset to 1 in **one** `setSearchParams` call; the field must restore its value on Back, Forward and direct links (student's requirement).
- **Concepts explained:** controlled input, form `onSubmit` + `preventDefault`, resetting component state with `key`, why syncing props→state in `useEffect` is avoided, semantic `<search>` element (Oxlint `prefer-tag-over-role`).
- **Student's part:** wrote `handleSearch` — one `setSearchParams` call copying previous params, `page` → `1`, set or delete `search`. No `replace`: "a search should stay in the browser history." Checks: lint (1 warning, see TODO), format (editor had switched the file to double quotes — auto-fixed), build, unit test, E2E smoke all pass.
- **TODO:** Student's editor formats with double quotes — align editor with Oxfmt.
- **Explain-back (student) — `key` on `SearchForm`:** "Without `key`, after Back the field could still show 'morty' while the URL and the list already show 'rick' — `useState` reads its initial value only on mount."

## 2026-12-21 — Refactor: URL logic → `useCatalogParams`

- **Did:** Moved `parsePage`, the default-`page=1` effect and the student's search handler (renamed `applySearch`, logic unchanged) from `CharactersPage` into `src/hooks/useCatalogParams.ts`, which returns `{ page, search, applySearch }`. `CharactersPage` is now ~25 lines and only composes hooks + components. Oxlint `max-lines-per-function` warning gone.
- **Options considered:** keep as is (warning only) vs extract URL logic into a hook vs extract the loading/error/success rendering into a component — criteria: reuse in stage 5 (keep `page`/`search` when opening/closing details) and stage 6 (normalizing `?page`), testability, readability.
- **Decision & justification:** **custom hook `useCatalogParams`** — "separates responsibilities, simplifies `CharactersPage` and prepares it for the next stages."
- **Concepts explained:** custom hooks as a way to group related logic; behavior-preserving refactor.
- **Checks:** lint, format, build, unit test, E2E smoke pass. One-off browser check (scratch script, not committed): `/` → `?page=1`, Next → `?page=2`, search "rick" → `?page=1&search=rick`, second search "morty" updates the URL. The remaining scenarios (Back restores the field, direct link, "zzzz", empty search) could not be completed: the Rick and Morty API started answering **429 Too Many Requests** (each list page = 1 API call + 20 avatar requests to the same domain); the 429 has no CORS header, so the browser reports a CORS error and the app correctly shows "Failed to fetch".
- **TODO:** Student checks the remaining scenarios manually. Rate limiting matters for stages 7–8: real-API E2E runs can be flaky — revisit when deciding the network-mocking strategy (`page.route` vs real API). Error message for network failures is raw ("Failed to fetch") — stage 6.

## 2026-12-21 — Stage 5: master-detail via `Outlet`

- **Did:** Route tree: pathless layout route with `CharactersPage` wrapping `index` (no selection) and `character/:id`; `<Outlet />` in `CharactersPage` beside the list; `useCatalogParams` builds links that keep the current query (`detailsLink(id)`, `listLink`); `useCharacter(id)` hook. Student writes `CharacterDetails` (`useParams`, loading, error, Close) and makes `CharacterCard` a link.
- **Options considered:** F1 list at `/` + details at `/character/:id` (pathless layout route) vs list at `/characters` + `/characters/:id` with a redirect from `/`. F2 copy `location.search` into each link vs a link builder in `useCatalogParams`. F3 Close → link to the list with params vs `navigate(-1)`. F4 separate `useCharacter(id)` vs one generic fetch hook vs `useEffect` in the component. F5 invalid id → message in the details panel vs 404 page vs defer. Criteria: what `/` shows / redirects, URL readability, `NavLink` active state, changes to existing code, one place for URL logic, direct-link behavior of Close, history entries, duplication vs complexity, race conditions. Reading: `docs/router.md` → Routing (nested, layout, index routes), Outlet, useParams.
- **Decision & justification:**
  - F1: **A — list at `/`, details at `/character/:id`** — "keeps the current catalog route and doesn't require reworking pagination."
  - F2: **link builder in `useCatalogParams`** — "URL-parameter logic stays in one place."
  - F3: **Close links to the catalog keeping `page` and `search`; no `navigate(-1)`** — "the user may open the details directly."
  - F4: **separate `useCharacter(id)` modelled on `useCharacters`, with `AbortController`** — "simpler, doesn't complicate working code."
  - F5: **error inside the details panel** — "the catalog stays usable"; full ID validation at stage 6.
- **Explain-back (student):** "`useCharacters` doesn't refetch when details open because `CharactersPage` stays mounted and the effect deps `[page, search]` don't change."
- **Concepts explained:** nested routes one level deeper, pathless layout route, index routes can't have children, `useParams` returns strings, why the parent route stays mounted, `instanceof` as type narrowing, search-only links keep the current pathname.
- **Student's part:** wrote `CharacterDetails` — `useParams` → `Number(id)` → `useCharacter`; `<aside>` root; Close `Link` to `listLink`, visible in every state; loading text; `ApiError` 404 → "Character not found", other errors → "Something went wrong"; image, name, status, species, gender, origin, location.
- **Follow-up decisions:**
  - Card URL: **`href` passed via props** (`CharacterList` gets `getDetailsLink`) — "a presentational component shouldn't be responsible for building URLs." `Pagination` follows the same pattern (`getPageLink` prop) instead of reading `useSearchParams` itself.
  - F6 (paginating / searching while details are open): **close the details** — "so we don't show a character that may not be in the current list." Page and search links now go to `/` keeping the other params; history entries are kept (no `replace`). `applySearch` uses `navigate` instead of `setSearchParams` because `setSearchParams` keeps the current pathname.
- **Did (coach, after the student's part):** `CharacterCard` wraps image + name in a `Link`; `pageLink` in `useCatalogParams`; pure helpers `toUrl` and `withSearch` moved out of the hook (Oxlint `max-lines-per-function`); `src/index.css` flex layout.
- **Checks:** lint (0 warnings), format, build, unit test, E2E smoke pass. One-off browser check (scratch script, avatars blocked to stay under the API rate limit): open details from `?page=2&search=rick` → `/character/218?page=2&search=rick` with **0** new list requests; Close → `/?page=2&search=rick`; Back reopens details; Next while open → `/?page=3&search=rick`, details closed; search while open → `/?page=1&search=morty`, details closed; `/character/99999?page=1` → "Character not found"; Close from a direct link → `/?page=1`.
- **TODO:** `/character/abc` → `Number('abc')` is `NaN` → request to `/character/NaN` — stage 6. `useCatalogParams` (with the default-page effect) now runs in both `CharactersPage` and `CharacterDetails` — harmless (same check), note for review.
- **Explain-back (student) — `navigate` vs `setSearchParams`:** "`setSearchParams` changes only the query and keeps the current path, so after a new search the details would stay open. `navigate` changes pathname and query together, returning the user to the catalog."

## 2026-12-21 — Stage 6: edge cases

- **Did (coach):** G3 — `getCharacters` returns the empty result for a search 404 only when `page === 1`. G2 — new `ListError` component: `ApiError` 404 → "Page not found." + link to `pageLink(1)` (keeps `search`). G5 — `src/api/errorMessage.ts`: `ApiError` → "The server could not handle the request…", anything else (network / 429 seen as CORS) → "Could not reach the server…"; used by `ListError` and `CharacterDetails`. G4 — `parseId` in `CharacterDetails` (positive integer or `null`); `useCharacter(id: number \| null)` is always called, skips the fetch for `null` and returns "Character not found". G7 — `CharactersPage` passes `{ listLink }` via `<Outlet context>` (typed `CatalogOutletContext`); `CharacterDetails` reads it with `useOutletContext` and no longer calls `useCatalogParams`. G1 — to be written by the student.
- **Checks:** lint, format, type check, unit test pass. One-off browser check (scratch script): `?page=99&search=rick` → "Page not found." (was "No characters found."); its link → `/?page=1&search=rick`; `?page=1&search=zzzz` → "No characters found."; `?page=99` → "Page not found."; `/character/abc|0|-1|1.5` → "Character not found" with **0** detail requests; Close from `/character/abc` → `/?page=1`; simulated network failure → "Could not reach the server…"; simulated HTTP 500 in details → "The server could not handle the request…". G6: page 2 response delayed 3 s, search "rick" submitted meanwhile → page-2 request canceled, list shows "rick" results and stays so after the delay.
- **Options considered:** probed the API first (`?page=99` → 404, `?page=99&search=rick` → 404 shown as "No characters found." — bug, `/character/abc` → 500, `/character/0|-1|1.5` → 404, `?page=0|abc` → page 1). G1 invalid `page`: normalize to 1 with `replace` vs nearest valid value vs "Invalid page" message. G2 out-of-range page: message with link vs auto-redirect vs generic error. G3 empty search vs missing page: 404 → empty only on page 1 vs distinguish in the component vs accept. G4 invalid id: validate before request vs rely on the API vs 404 page. G5 errors: human text by error type vs + "Try again" vs raw text. G7 duplicated normalization effect: split the hook vs pass `listLink` via `Outlet` context vs leave (idempotent). Criteria: URL matches the screen, history entries, user clarity, where API quirks live, wasted requests / rate limit, rules of hooks, consistency list vs details, time to deadline, single responsibility. Reading: useOutletContext.
- **Decision & justification:**
  - G1: **normalize invalid `page` to 1 with `replace`** — "the URL matches the screen and no extra history entries."
  - G2: **"Page not found" with a link to page 1, keeping the search.**
  - G3: **404 with search → empty result only on page 1; other pages → `ApiError(404)`.**
  - G4: **validate the id before the request; "Character not found" in the panel without calling the API, following the rules of hooks.**
  - G5: **clear messages by error type; no "Try again" for now.**
  - G6: **keep `AbortController` + result keys; verify a stale request can't overwrite current data.**
  - G7: **`Outlet` context + `useOutletContext` for `listLink`** — "so normalization runs in one place."
- **Concepts explained:** idempotent effects, rules of hooks (no conditional calls), `Outlet` context, two-level race protection (abort + result key), why a 429 looks like a CORS/network error in the browser.
- **Student's part (G1):** changed the normalization effect's condition from `!searchParams.has('page')` to `searchParams.get('page') !== String(page)` — the raw URL value is compared with the normalized number; when they differ the URL is rewritten to `String(page)` with `replace`, other params kept; `page` added to the effect deps. Coach updated the two outdated comments and the formatter fixed indentation.
- **Checks (G1):** lint, format, build, unit test, E2E smoke pass. Browser check (visit `/about` first, then the URL, then Back): `/`, `?page=abc`, `?page=0`, `?page=1.5`, `?page=01` → `?page=1`; `?page=-3&search=rick` → `?page=1&search=rick`; `?page=2` unchanged; `/character/1?page=xyz` → `/character/1?page=1`; Back always returns to `/about` (the invalid URL was replaced, not pushed).
- **TODO:** "Try again" button — deferred by student.
- **Explain-back (student) — `replace` in normalization vs none in `applySearch`:** "Normalizing the URL is a technical fix of the address, so `replace`; a new search is a user action, so it stays in browser history."

## 2026-12-21 — Stage 7: unit tests (Vitest + RTL) — setup

- **Did:** Test helpers in `src/test/`: `fixtures.ts` (`makeCharacter`, `makeListResponse`), `mockFetch.ts` (`vi.spyOn(globalThis, 'fetch')` + `jsonResponse`), `renderApp.tsx` (`MemoryRouter` + `initialEntries` + a `LocationDisplay` that exposes the current URL). `vitest.setup.ts`: `vi.restoreAllMocks()` after each test. Smoke test rewritten with the helpers — no real network anymore. Coverage after setup: statements 54.4% (target 80%). Test files are colocated next to the code they test.
- **Options considered:** H1 `vi.spyOn(globalThis, 'fetch')` vs `vi.mock('../api/characters')` vs MSW — criteria: whether our own API logic (G3, `response.ok`) is exercised, setup cost, extra dependency. H2 scope — routing, pagination, details, pure helpers. Reading: Vitest → Mocking; RTL → Queries priority; React Router → Testing.
- **Decision & justification:**
  - H1: **`vi.spyOn(globalThis, 'fetch')`** — "tests our API logic too, without real network requests and without extra dependencies."
  - H2: **test API, routing, pagination, search, details, hooks and error handling.**
- **Concepts explained:** `MemoryRouter` + `initialEntries`, mocking at the `fetch` boundary, `findBy*` (async, waits) vs `getBy*` (sync), restoring mocks between tests, coverage thresholds in CI.
- **TODO:** —

## 2026-12-21 — Stage 7: unit tests — implementation

- **Student's part:** wrote the 404 routing test in `src/App.test.tsx` — `renderApp('/some/unknown/page')`, `getByRole('heading', { name: /404/ })`, back link `toHaveAttribute('href', '/')`; synchronous `getBy*` because the page renders without a request. Coach added the `u` regex flag (Oxlint `require-unicode-regexp`) and the formatter fixed quotes.
- **Did (coach):** 39 tests in 5 files, network mocked via `vi.spyOn(globalThis, 'fetch')` only:
  - `src/App.test.tsx` — routing: `/` → list, unknown route → 404, `/about` + course link, nav links + `active` class.
  - `src/api/characters.test.ts` — request URL (`page`, trimmed `name`, no `name` for blank search), G3 (404 on page 1 with search → empty, on page 99 → `ApiError(404)`), other HTTP errors → `ApiError`, `getCharacter` by id and 404.
  - `src/api/errorMessage.test.ts` — `ApiError` vs `TypeError` messages (G5).
  - `src/pages/CharactersPage.test.tsx` — loading → list + pagination; `/` → `?page=1`; `?page=abc|0|-3|1.5&search=rick` → `?page=1&search=rick` (G1); the URL's page is requested; Next / Previous update the URL, no link past the edges; pagination keeps `search`; out-of-range → "Page not found." + link to page 1 (G2); network failure message; search on submit only, trimmed, resets page to 1; field filled from the URL; cleared search removes the param; "No characters found.".
  - `src/components/CharacterDetails.test.tsx` — nothing selected on first load; opening keeps page + search in the URL and the list stays; loading indicator (response held "in flight" with a pending promise); Close returns to the list with the same params; Next closes details (F6); invalid ids → "Character not found" with 0 detail requests (G4); API 404; server 500 message with Close still visible.
- **Concepts explained:** testing behavior through the UI instead of hooks directly, `within()` to scope queries, `it.each` for table-driven cases, flaky tests (a mock that answers instantly hides the loading state → hold the response with a pending promise), checking that a test can fail.
- **Checks:** harness, lint (0 warnings — long `describe` blocks split, not the rule disabled), format, build, E2E smoke pass. `pnpm coverage`: **statements 98.4%, branches 93.67%, functions 100%, lines 98.36%** (thresholds 80/50/50/80 unchanged). Tests run 4× in a row green. Mutation check: removing `&& page === 1` (G3) fails 2 tests; restoring the old G1 condition fails 4 tests; code restored afterwards.
- **TODO:** Uncovered: the "aborted request" early return in both fetch hooks (covered by the race-condition browser check in stage 6, not by unit tests).

## 2026-12-21 — Stage 8: E2E tests (Playwright)

- **Did:** (in progress) `e2e/mockApi.ts` — `page.route` fake Rick and Morty API (6 characters, 2 per page → 3 pages, case-insensitive name filter, 404 for no match / out-of-range page / unknown id, avatars answered with an empty SVG). Coach writes `pagination.spec.ts` and `not-found.spec.ts` as worked examples; student writes `details.spec.ts` and `search.spec.ts`. `example.spec.ts` (starter smoke test) replaced.
- **Options considered:** I1 network in E2E: `page.route` mocks vs the real API — criteria: stability (the real API returned 429 during this session), how "end-to-end" the test is, CI behavior. I2 spec structure: Page Object vs inline selectors — criteria: number of scenarios, repetition, readability. Reading: Playwright → Writing tests, Locators, Page Object Models, Mock APIs.
- **Decision & justification:**
  - I1: **`page.route` mocks** — "tests don't depend on the external API."
  - I2: **inline selectors, no Page Object** — "there are only a few scenarios."
  - Scope (from `TASK.md`): pagination, opening/closing details, search, 404 — plus checking that the URL matches the visible state.
- **Concepts explained:** `page.route` + `route.fulfill`, web-first assertions (`toHaveURL`, `toBeVisible` auto-wait and retry — no `waitForTimeout`), role-based locators, `goBack` / `goForward`, direct deep-URL visit as a check of the SPA fallback on `pnpm preview`.
- **Coach's part:** `e2e/pagination.spec.ts` (3 tests: `/` → `?page=1`, Next → `?page=2`, Back / Forward keep URL and list in sync; direct link `?page=3`, no Next on the last page; `?page=abc` → `?page=1`) and `e2e/not-found.spec.ts` (deep unknown URL → 404 inside the layout, link back → `/?page=1`). Checks: lint, format pass; E2E 4/4, and 12/12 with `--repeat-each=3`. Coach accidentally staged the deletion of `example.spec.ts` with `git rm` and unstaged it right away (`git restore --staged`) — the student handles Git.
- **Student's part:** `e2e/details.spec.ts` — no panel on `/?page=1`; click "Morty Smith" → `/character/2?page=1`, heading inside the panel (locator scoped to `complementary`), list still visible; Close → `/?page=1`, panel gone (`toHaveCount(0)`). `e2e/search.spec.ts` — from `/?page=3` type "smith": URL unchanged before submit; Search → `/?page=1&search=smith`, Morty visible, Birdperson gone; Next → `/?page=2&search=smith`; second test: "zzzz" → `/?page=1&search=zzzz` + "No characters found.". Used `exact: true` on the Search button. No changes needed by the coach.
- **Checks (full set):** harness ✓, lint 0 warnings ✓, format ✓, `tsc` + build ✓, unit 39/39 ✓, coverage statements 98.4% / branches 93.67% / functions 100% / lines 98.36% ✓, E2E 7 tests × `--repeat-each=3` = 21/21 ✓ (headless, against `pnpm build && pnpm preview`, network mocked). Scan: no `any`, `ts-ignore`, `window.location`, class components or component libraries; the only `document.querySelector` is the starter's `#root` lookup in `main.tsx` (outside components).
- **Explain-back (student) — stage 7:** "Checking `location` after typing but before submit confirms the search is applied only after pressing Search."
- **TODO:** Stage 9 — deploy with SPA fallback, PR into `routing` with the live link.

## 2026-12-21 — Stage 9: deploy config (Vercel) + UI polish

- **Did:** `vercel.json` with one rewrite `/(.*)` → `/index.html` (Vercel applies rewrites only when no static file matches, so `/assets/*.js` keep working). CSS rewritten in `src/index.css` (plain CSS, no UI libraries): design tokens in CSS variables, sticky header with pill-style `NavLink`s (`.active`), card grid (`grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr))`), card hover, status dot via `data-status` (the status text stays), sticky details panel on desktop, full-screen details sheet on ≤ 768 px, styled pagination (disabled Previous / Next dimmed), notices and alerts, visible `:focus-visible` outline, `prefers-reduced-motion`. Markup changes are `className`s only (+ `data-status` on the card status) — no logic, text or roles changed.
- **Options considered:** J1 Netlify vs Vercel vs GitHub Pages — criteria: SPA fallback config, base path (GitHub Pages serves under `/rs-school-react/` → Vite `base` + router `basename`), time to deadline, account, how deploys are triggered. Reading: Vite → Deploying a Static Site; Netlify redirects; Vercel rewrites.
- **Decision & justification:** J1: **Vercel** — "I already used it for Task 1, and it supports the SPA fallback without changing the routing architecture." UI polish requested by the student (minimal modern look, card grid, details panel, mobile, no UI libraries, no functional changes).
- **Concepts explained:** server rewrite vs redirect for SPA deep links; CSS grid `auto-fill` + `minmax`; media queries; `prefers-reduced-motion`.
- **Checks (final):** harness ✓, lint 0 warnings ✓, format ✓, build ✓, unit 39/39 ✓, coverage statements 98.4% / branches 93.67% ✓, E2E 21/21 (`--repeat-each=3`) ✓. Screenshots at 1280 px and 390 px reviewed (list + details).
- **TODO:** Student deploys to Vercel, checks a direct visit + reload on `/character/2?page=1` and `/unknown` on the live URL, opens the PR into `routing` with the live link. Known UI nuance: with details open (`/character/:id`) the "Characters" nav link is not highlighted because of `end` — left as is.

## 2026-12-21 — Session summary: decision points & AI usage

- **Decision points (reconciled):** router choice — React Router ✓; data vs declarative mode — declarative ✓; URL schema — query params for page/search, path param for id ✓; testing strategy — `fetch` spy, behavior tests through the UI ✓; E2E scope & structure — `page.route` mocks, inline selectors, four journeys ✓; deploy — Vercel ✓. All decided and justified by the student. Deferred by student: "Try again" button.
- **AI usage:** an AI coach (Claude Code) explained concepts, laid out options + criteria at each decision point, reviewed the student's code, wrote the parts agreed per stage, ran checks and kept this log. The student made every architectural decision and wrote: `AboutPage`, `NotFoundPage`, `CharacterCard`, the search handler, `CharacterDetails`, the G1 URL normalization, the 404 unit test, and the `details` / `search` E2E specs. No secrets or personal data were shared with external services.
