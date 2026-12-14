# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — Planning, Open-Meteo, component tree & search state placement

- **Did:** Reviewed TASK.md and project state (Feature 1 setup already in place). Studied Open-Meteo: two-step flow — Geocoding API (city → coordinates), then Forecast API (coordinates → current weather). Sketched component tree: App → SearchBar, WeatherCard, SavedLocations → SavedLocationItem.
- **Options considered:** Search state (`city` + `units`) inside SearchBar (exposes `onSearch(city, units)`) vs lifted to App (controlled via props). Criteria: who needs the values and when, testing SearchBar in isolation, prop count, where units come from when saving. Reading: react.dev — Sharing State Between Components, useState.
- **Decision & justification:** Option A — state lives in SearchBar, "because App needs these values only after Search is pressed, not while typing." Empty/whitespace input shows "Please enter a city name" and sends no request.
- **Concepts explained:** API, endpoint, query parameters, JSON, HTTP status codes, geocoding; component decomposition, props / callback props, controlled input, form submit + preventDefault, lifting state up.
- **TODO:** Implement SearchBar; describe API response types; decide how `tempC` relates to imperial units.

## 2026-12-14 — Shared types & pre-commit failure

- **Did:** Student created `src/types/weather.ts` with `Units`, `Status`, `SavedLocation` exactly as specified in TASK.md. First commit was blocked by the Husky pre-commit hook: `oxlint` checks the whole working tree, and an empty untracked `src/components/SearchBar.tsx` violated `unicorn(no-empty-file)`; `oxfmt` also flagged a missing trailing newline. Student removed the empty file, ran `pnpm format:fix`, re-staged and committed (`24ae44a`). Husky and lint stayed enabled.
- **Options considered:** n/a — tooling fix, no design choice.
- **Decision & justification:** Unresolved (not student's call) — no design decision in this step.
- **Concepts explained:** Git hooks / Husky, staging area (re-`git add` after formatting), untracked files still being linted; optional properties (`?`) as `T | undefined` and type narrowing. Student explained `?`: "property is optional — `weather` is absent until data is fetched, `error` only exists on failure; `status` is required because we always need to know the request state."
- **TODO:** —

## 2026-12-14 — SearchBar (controlled input, units selector, validation) + App integration

- **Did:** Student implemented `src/components/SearchBar.tsx` from an AI-provided skeleton (imports, props interface, handler signatures, TODO slots) and filled in the logic: three `useState` (`city` = `''`, `units` = `'metric'`, `error` = `null`), controlled `<input>` and `<select>` with labels, `isUnits` type guard, `handleSubmit` with `preventDefault`, `trim()` validation and `role="alert"` message. `App.tsx` replaced the placeholder with heading + Search/Results sections and a temporary `search` state showing the submitted values. Lint/format/test/build pass (one `max-lines-per-function` warning). Committed as `4ff8e4e`. AI reviewed the code: no critical issues; optional notes — redundant `setError(null)` in submit, naming the inline `{ city; units }` type, `aria-invalid`/`aria-describedby`, layout CSS pending.
- **Options considered:** (1) Where to `trim()` — SearchBar vs App. (2) Narrowing `<select>` value — type assertion (`as Units`) vs type guard. (3) `max-lines-per-function` warning — leave, extract the units selector, or compact markup; criteria: clarity vs mere brevity, whether the extracted part is self-contained.
- **Decision & justification:** (1) `trim()` in SearchBar — "this component is responsible for validating input, App should receive already-cleaned values." (2) Type guard — "it checks the actual value at runtime." (3) Leave the warning until the final refactor (student's call). Error message clears as soon as the input becomes non-empty; API requests will live in App.
- **Concepts explained:** callback props, `import type`, `useState` type parameters, React 19 event types (`ChangeEvent`, `SubmitEvent`; `FormEvent` deprecated), type assertion vs type guard (`value is Units`), `role="alert"` and label/`id` association for accessibility and RTL queries.
- **TODO:** Tests for SearchBar; layout CSS; optional review notes above.

## 2026-12-14 — Testing strategy

- **Did:** Chose the testing approach and listed SearchBar test scenarios.
- **Options considered:** (A) Behavior through user actions — `userEvent`, role/label queries, assertions on visible output and on a mocked `onSearch` (`vi.fn()`). (B) Testing internal state/handlers directly. Criteria: does the test survive refactoring, what SearchBar promises its parent, how to check validation without inspecting `useState`. Reading: `docs/README.md` → React Testing Library (Intro, Guiding Principles), Vitest `vi.fn()`.
- **Decision & justification:** Option A — "I want to test the component's behavior independently of its internal implementation." Scenarios: search with metric; search with imperial; validation of empty and whitespace-only input; trimming before passing the city; error disappears after typing a valid name.
- **Concepts explained:** behavior vs implementation detail, mock functions.
- **TODO:** Write `SearchBar.test.tsx`; later — network mocking strategy for fetch tests.

## 2026-12-14 — SearchBar behavior tests

- **Did:** Student wrote 6 SearchBar tests (RTL + `userEvent`, mocked `onSearch` via `vi.fn()`): default metric search via Enter (`be34d36`), imperial selection, empty input, whitespace-only input, trimming, error disappearing after typing. AI provided a syntax cheat sheet, a test skeleton with `it` titles, and an Act/Assert table per scenario; the student wrote the test bodies. Results: 7/7 tests pass; global coverage — statements 95.45%, branches 83.33%, functions 85.71%, lines 95.45%; `SearchBar.tsx` 100% statements, 90% branches. Lint: 0 errors, 2 `max-lines-per-function` warnings (`SearchBar.tsx`, `SearchBar.test.tsx`); format and build pass.
- **Options considered:** n/a — implements the testing strategy logged above.
- **Decision & justification:** Follows "Testing strategy" (Option A). The `max-lines-per-function` warnings are left until the final refactor (student's call).
- **Concepts explained:** `getBy*` vs `queryBy*`, async `userEvent` actions, Arrange/Act/Assert, asserting that an error appeared before asserting it disappeared, mutation-style check (temporarily removing `.trim()` to confirm the test fails), pre-push runs tests but not coverage.
- **TODO:** `App.tsx:12` (temporary `handleSearch`) uncovered until fetch replaces it; run `pnpm coverage` before submission.
