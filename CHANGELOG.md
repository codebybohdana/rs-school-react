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

## 2026-12-14 — Search fetch: effect cleanup, hook boundary, units normalization, network mocking

- **Did:** Decided the architecture for Features 3 + 6 (search fetch) before implementation. Planned files: `src/api/openMeteo.ts` (geocoding + forecast functions), response types in `src/types/weather.ts`, `src/hooks/useWeatherSearch.ts`, `src/components/WeatherCard.tsx`, App integration. AI provided skeletons with TODO slots; the student implements the logic.
- **Options considered:** R1 cleanup — `AbortController` vs `ignore` flag (criteria: what happens to the request, console noise on cancel, StrictMode double-run). R2 — effect inline in App vs custom hook `useWeatherSearch` (criteria: App size, isolated testability, reuse for per-item refetch). R3 — `tempC` vs imperial: fetch in selected units and store as-is vs always fetch Celsius and convert for display (criteria: field name matches value, "fetch in selected units" requirement, changing units later). R4 — `vi.stubGlobal('fetch')` vs `vi.mock` of the API module vs MSW (criteria: closeness to real behavior, URL building covered, setup cost). Reading: `docs/hooks.md` → `useEffect`, Custom Hooks; react.dev "Fetching data with Effects"; Vitest Mocking.
- **Decision & justification:** R1 — A, `AbortController`: "cancel outdated requests and never update state with stale results; AbortError is not shown to the user." R2 — B, `useWeatherSearch`: "separate responsibilities, keep App light, simplify testing." R3 — student's own option C: "request the API in the selected units, but normalize temperature to Celsius before storing in `tempC` — satisfies both requirements." R4 — A, stub global `fetch`: "test URL building, parameters and response handling without real requests or extra libraries."
- **Concepts explained:** effect cleanup and unmount, StrictMode double-invoking effects in dev, `fetch` not rejecting on HTTP errors (`response.ok`), geocoding "not found" returned as 200 without `results`, `AbortError`, `response.json()` returning `any` and annotating it.
- **TODO:** Implement API layer, hook, WeatherCard, App integration; tests for API + hook + loading/error UI.

## 2026-12-14 — API layer & temperature utils (review)

- **Did:** Added response/query types to `src/types/weather.ts` (`GeoResult`, `GeocodingResponse`, `CurrentWeather`, `ForecastResponse`, `SearchQuery`, `SearchResult`), `src/utils/temperature.ts` (`toCelsius`, `formatTemperature`) and `src/api/openMeteo.ts` (`geocodeCity`, `fetchCurrentWeather` with `AbortSignal`). The implementation was prepared by the student with AI assistance from the skeletons; AI then reviewed it against R1–R4: no critical issues; `tsc`, lint (0 errors) and format pass. Review notes: (1) raw `TypeError: Failed to fetch` would reach the user on network failure; (2) geocoding HTTP error text "Failed to find city" reads like "not found"; (3) coverage will drop until API/utils have tests; (4) `signal ?? null` is unnecessary without `exactOptionalPropertyTypes`; (5) the `weather` shape is duplicated in `SavedLocation` and `SearchResult`.
- **Options considered:** For each review note — fix now, fix later in the hook/tests, or leave. Explanations and decisions were discussed with AI.
- **Decision & justification:** Student's choices: (1) map network errors to a human-readable message in `useWeatherSearch`; (2) fix the HTTP error text now; (3) leave until the testing stage; (4) simplify to `{ signal }`; (5) extract a shared `WeatherData` type (the `SavedLocation` shape stays unchanged). Student's explanations: (a) "`fetch` does not throw on HTTP 404/500, so we check `response.ok` and handle such responses ourselves"; (b) "optional chaining returns `undefined` when `results` is missing, so the result can be checked safely"; (c) "the AbortController is created in `useEffect`, its signal is passed to `fetch`, and cleanup calls `controller.abort()` to cancel the request."
- **Concepts explained:** `response.ok` vs rejected `fetch`, optional chaining on missing API fields, `AbortSignal` ↔ effect cleanup, `exactOptionalPropertyTypes`, coverage `include` scope.
- **TODO:** Apply fixes 2, 4, 5; implement `useWeatherSearch` with network-error mapping; tests for `temperature.ts`, `openMeteo.ts` and the hook.
