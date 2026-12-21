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
