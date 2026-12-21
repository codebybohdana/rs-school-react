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
