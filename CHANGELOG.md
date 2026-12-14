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

## 2026-12-14 — useWeatherSearch, WeatherCard & App integration (review)

- **Did:** Review fixes from the API step committed (`bb1968b`): `{ signal }` shorthand, shared `WeatherData` type, HTTP-status error text for the forecast request. Implemented (prepared with ChatGPT, not yet committed): `src/hooks/useWeatherSearch.ts` — `useEffect` keyed on `query`, `AbortController` per run with `controller.abort()` in cleanup, `signal.aborted` checks after each `await`, `AbortError` ignored, `TypeError` mapped to "Unable to connect. Please check your internet connection.", previous result cleared while loading, `tempC` normalized via `toCelsius`; `src/components/WeatherCard.tsx` — name, `formatTemperature` in the search units, raw weather code; `App.tsx` — `SearchQuery` state, loading / error / success rendering. Tests 7/7 pass, `tsc` and format pass. AI review findings: (critical) `pnpm lint` fails — `jsx-a11y(prefer-tag-over-role)` on `<p role="status">`, which the AI itself had suggested; (critical) in `geocodeCity` the two error messages are swapped — a city that is not found now shows "Location service unavailable (HTTP 200)" and the "City not found" message is gone; (optional) `AbortError` check is redundant after the `signal.aborted` check in `catch`; `return query ? state : INITIAL_STATE` is unnecessary; any `TypeError` (including programming bugs) is reported as a network error; a non-JSON response would surface a raw `SyntaxError` message; three `max-lines-per-function` warnings in the hook.
- **Options considered:** Loading UI — clear the previous result vs keep it visible while loading (criterion: what the user should see while waiting).
- **Decision & justification:** Implementation clears the previous result while loading — Declined by student — chosen in the ChatGPT-prepared code, no reason given yet. Justification still owed.
- **Concepts explained:** effect cleanup ordering with `AbortController`, why an aborted `fetch` never reaches `setState`, `role="status"` vs the `<output>` element, `TypeError` as both network and programming error.
- **TODO:** Fix the lint error and swapped geocoding messages before committing; decide on optional notes; tests for API, utils and the hook.

## 2026-12-14 — Critical fixes & error-message mapping

- **Did:** Fixes prepared with ChatGPT (not yet committed): loading indicator changed from `<p role="status">` to `<output>` (implicit `status` role) — lint now 0 errors, 5 `max-lines-per-function` warnings; `geocodeCity` error messages un-swapped — HTTP failure → "Location service unavailable (HTTP n)", empty `results` → `City "…" not found`; added `getErrorMessage(error: unknown)` in the hook: `SyntaxError` → "The weather service returned an invalid response…", `TypeError` → "Unable to connect…", other `Error` → its message, otherwise a generic text. Format, 7/7 tests, build pass. Optional notes 3 (redundant `AbortError` check), 4 (`query ? state : INITIAL_STATE`) and 7 (hook length) left as-is; note 5 (`TypeError` also covers programming bugs) accepted as-is. Coverage currently below the bar: statements 38.46%, branches 28.57%, functions 47.05%, lines 39.18% — `openMeteo.ts`, `temperature.ts`, `WeatherCard.tsx` and the hook are untested.
- **Options considered:** For a non-JSON response — leave the raw `SyntaxError` text vs map it to a human-readable message.
- **Decision & justification:** Student chose to map `SyntaxError` to a human-readable message (Feature 3 requires human-readable errors). Clearing the previous result while loading — justification still owed (see previous entry).
- **Concepts explained:** semantic `<output>` vs `role="status"`, implicit ARIA roles, narrowing `unknown` errors with `instanceof`.
- **TODO:** Commit hook/card/App; tests for `temperature.ts`, `openMeteo.ts`, `useWeatherSearch`, App loading/error/success UI.

## 2026-12-14 — Test plan for API, utils, hook and App

- **Did:** Agreed a test plan (20 scenarios): `temperature.test.ts` (conversion + rounding), `openMeteo.test.ts` (results, URL params, not-found, HTTP errors, `temperature_unit`, `signal` passed), `useWeatherSearch.test.ts` (idle, success + °C normalization, not-found, network, invalid JSON, abort on unmount), `App.test.tsx` (loading → card, error shown). Network mocked with a typed `vi.fn<typeof fetch>()` via `vi.stubGlobal` (R4). AI provided the scenario tables and syntax hints; the student writes the tests.
- **Options considered:** Test the hook directly with `renderHook` vs only through App integration vs both. Criteria: one App test covers hook + WeatherCard + App at once; `renderHook` gives finer control over cancellation and rerender.
- **Decision & justification:** Both — "`renderHook` to check states and cleanup, App integration tests to check the full search scenario." Student's explanation of `getErrorMessage` order: "`SyntaxError` and `TypeError` are subtypes of `Error`, so they must be checked before the generic `Error`; the order between `SyntaxError` and `TypeError` doesn't matter."
- **Concepts explained:** `toBeCloseTo` for floats, `waitFor` / `findBy*`, `mockResolvedValueOnce` per request (a `Response` body can be read once), stable `query` reference in `renderHook` to avoid an effect loop, never-resolving promise to test abort on unmount, mutation-style checks.
- **TODO:** Implement the tests; report actual coverage.

## 2026-12-14 — Test skeletons created by AI

- **Did:** At the student's request, AI created test skeletons (no assertions): `src/utils/temperature.test.ts`, `src/api/openMeteo.test.ts`, `src/hooks/useWeatherSearch.test.ts`, and added two `it.todo` cases plus a `fetch` stub setup to `src/App.test.tsx` (smoke test kept). Each scenario from the agreed test plan is an `it.todo` with a TODO hint comment; shared setup (typed `vi.fn<typeof fetch>()`, `vi.stubGlobal` / `vi.unstubAllGlobals`, `mockReset`) is in place. Imports of the code under test, the `jsonResponse` helper and the `lvivImperial` query are commented out, because unused identifiers fail `oxlint` (`no-unused-vars`) and `tsc`. Current state: `tsc`, lint (0 errors) and format pass; tests 7 passed, 20 todo. Not committed (student asked to confirm first).
- **Options considered:** n/a — scaffolding for the test plan logged above.
- **Decision & justification:** Follows "Test plan for API, utils, hook and App" (both `renderHook` and App integration tests).
- **Concepts explained:** `it.todo` (listed but not run, so no false green), unused imports breaking lint/typecheck, `no-warning-comments` warnings for TODO comments.
- **TODO:** Student writes the test bodies and uncomments imports; report actual coverage.

## 2026-12-14 — Tests for API, utils, hook and App (review)

- **Did:** Test bodies written with ChatGPT from the AI skeletons: `temperature.test.ts` (4), `openMeteo.test.ts` (8: first result, URL params, not-found, HTTP 500/503, `temperature_unit`, `signal` passed), `useWeatherSearch.test.ts` (7: idle without fetch, success + °F→°C normalization, not-found, network `TypeError`, invalid JSON, abort on unmount, previous request aborted on query change), `App.test.tsx` (smoke + loading → weather card with a deferred geocoding promise + not-found alert). Results: 28/28 tests pass; coverage — statements 93.58%, branches 87.75%, functions 100%, lines 97.29%; `useWeatherSearch.ts` 84.37% statements (lines 31, 84 uncovered). `tsc`, lint (0 errors) and format pass. AI review: no critical issues — mocks are typed, stubbed per test and reset in `afterEach`; assertions target user-visible output and hook results. Optional notes: the pending-promise mocks ignore `AbortSignal`, so a late (stale) response arriving after abort is never exercised and the `catch` abort branch (line 84) stays uncovered; `jsonResponse` helper is duplicated in three files.
- **Options considered:** n/a — implements the test plan logged above.
- **Decision & justification:** Follows "Test plan for API, utils, hook and App".
- **Concepts explained:** a mock that never settles vs a mock that rejects on `abort` (real `fetch` behavior), why `fetch` is called synchronously inside the effect so the signal can be inspected right after `renderHook`.
- **TODO:** Commit tests; optional — signal-aware mock to test stale responses; Feature 4 (saved locations) state decision.

## 2026-12-14 — Saved locations: state tool decision & skeletons

- **Did:** Chose the state tool for the saved-locations collection. At the student's request, AI created skeletons with TODOs (no reducer logic): `src/state/savedLocationsReducer.ts` (discriminated-union `SavedLocationsAction`: `add`, `remove`, `refreshStart`, `refreshSuccess`, `refreshError`; every case returns `state` unchanged for now), `src/state/savedLocationsReducer.test.ts` (8 `it.todo`), `src/components/SavedLocations.tsx` (list with stable `key`) and `src/components/SavedLocationItem.tsx` (name, Refresh/Remove buttons wired to callbacks; status/weather rendering left as TODO). Not yet wired into App. `tsc`, lint (0 errors), format pass; tests 28 passed, 8 todo.
- **Options considered:** `useState` vs `useReducer` for the collection + per-item fetch lifecycle. Criteria: where the five transitions live, unit-testing update logic without rendering, consistency with several items loading at once, combining with `useLocalStorage`. Reading: `docs/hooks.md` → Basic Hooks (`useState`), Advanced Hooks (`useReducer`).
- **Decision & justification:** `useReducer` — "we have several operations: add, remove, refresh, loading, success and error."
- **Concepts explained:** discriminated unions for actions, keeping a reducer pure (id and `Date.now()` created by the caller), immutable updates (new array / `map`), list `key`s.
- **TODO:** Student implements reducer + tests; decide duplicate handling; decisions pending for `useLocalStorage` API / what to persist (Feature 5) and where the per-item refetch effect runs (Feature 6).

## 2026-12-14 — Persistence (Feature 5) & per-item refetch (Feature 6) decisions + skeletons

- **Did:** Logged the persistence and per-item refetch decisions. At the student's request, AI created/extended skeletons with TODOs (no business logic): `src/hooks/useLocalStorage.ts` (`readLocalStorage<T>(key, fallback, isValid)` stub returning the fallback; `useLocalStorage<T>(key, value)` with an empty write effect), `src/state/savedLocationsStorage.ts` (storage key, `isSavedLocationList` type-guard stub, `normalizeAfterReload` stub, `loadSavedLocations` lazy initializer), `SavedLocationItem.tsx` (per-item `useEffect` + `AbortController` with the fetch left as TODO; new `onRefreshSuccess` / `onRefreshError` props), `SavedLocations.tsx` (passes the new callbacks), reducer comments updated with the student's rules; test skeletons `useLocalStorage.test.ts`, `savedLocationsStorage.test.ts`, `SavedLocations.test.tsx` (`it.todo`). `tsc`, lint (0 errors; 2 expected "extra effect dependencies" warnings on empty effects), format and build pass; tests 28 passed, 30 todo.
- **Options considered:** Persistence — A `useLocalStorage` returning `[value, setValue]` with the reducer applied through `setValue`; B `useReducer` with a lazy initializer that reads storage + a reusable `useLocalStorage` that only writes; C a `usePersistedReducer` wrapper. Criteria: reusability, keeping `useReducer`, testability, corrupted JSON, items stuck in `'loading'` after reload. Refetch — A `useEffect` in each `SavedLocationItem`; B one effect in App/a hook watching all loading items. Criteria: per-item cleanup and abort, no duplicate requests, who dispatches the result, removal during loading. Reading: `docs/hooks.md` → Custom Hooks, `useEffect`; react.dev `useReducer` → "Avoiding recreating the initial state".
- **Decision & justification:** Persistence — B: "state is managed by `useReducer`, initial data is read through lazy initialization, and a reusable `useLocalStorage` is responsible for writing; corrupted JSON → empty list." Refetch — A: "each `SavedLocationItem` has its own `useEffect` and `AbortController`, which simplifies individual refetch and cleanup when a city is removed." Rules: duplicates (same coordinates + units) are not added; on refresh error the previous weather is kept; after reload `loading` → `success` if weather exists, otherwise `idle`.
- **Concepts explained:** lazy initializer (`useReducer(reducer, arg, init)`), validating `JSON.parse` output with a type guard instead of `as`, stable callback identity (`dispatch` is stable; new inline callbacks re-run the item effect), underscore-prefixed stub parameters.
- **TODO:** Implement reducer, storage helpers, `useLocalStorage`, item effect + rendering, `WeatherCard` Save button, App wiring; fill all `it.todo` tests.

## 2026-12-14 — Saved locations reducer (review) & callback stability decision

- **Did:** Reducer and its tests implemented with ChatGPT (not yet committed): `add` with duplicate check (same latitude + longitude + units → returns the same `state` reference), `remove` via `filter`, `refreshStart` / `refreshSuccess` / `refreshError` via `map` + object spread; `refreshError` keeps the previous weather; `default` returns `state`. 9 reducer tests (add without mutation, duplicate ignored, same place with other units allowed, remove, loading keeps weather, success replaces weather and clears error, error keeps weather and does not mutate the fixture, unknown id leaves items untouched). Results: 36 passed, 22 todo; `tsc`, format pass; lint 0 errors (new warning: reducer 51 lines > 50). Global coverage temporarily 77.98% statements because the new skeleton files have no tests yet. AI review: immutable and pure — no critical issues. Optional: `default` hides a missing case if a new action is added (exhaustive `never` check); `refreshStart` clearing a previous `error` is not asserted; "unrelated items" test uses a one-item list, so it doesn't show other items staying unchanged while one changes.
- **Options considered:** Callback stability for the per-item effect — wrap App callbacks in `useCallback` vs pass `dispatch` directly. Criteria: effect re-runs/duplicate requests, coupling of components to the reducer's action format.
- **Decision & justification:** `useCallback` — "so components don't depend directly on the reducer."
- **Concepts explained:** returning the same reference when nothing changes (React bails out of re-rendering), exhaustive switch with `never`, reference vs deep equality in tests (`toBe` vs `toEqual`).
- **TODO:** Optional reducer/test notes; commit; Feature 5 persistence.

## 2026-12-14 — Reducer committed; same-reference explanation

- **Did:** Reducer, its tests and the Feature 4–6 skeletons committed and pushed by the student. Started Feature 5 (persistence) in `useLocalStorage.ts`, `useLocalStorage.test.ts`, `savedLocationsStorage.ts`, `savedLocationsStorage.test.ts`.
- **Options considered:** n/a — comprehension check.
- **Decision & justification:** Student's explanation of returning `state` on a duplicate: "the data hasn't changed, so there's no need to create a new reference to the array." AI added: React compares by reference, so the same reference lets it skip re-rendering, and effects that depend on the list (e.g. `useLocalStorage`) don't re-run.
- **Concepts explained:** reference equality as React's change signal (`Object.is`).
- **TODO:** Implement and test persistence; send for review.

## 2026-12-14 — Persistence status check

- **Did:** Checked the state after commit `719addb` ("feat: persist saved locations with useLocalStorage"). The commit contains only the AI skeletons: `readLocalStorage` still returns the fallback (`_key` / `_isValid` unused), the write effect in `useLocalStorage` is empty, `isSavedLocationList` / `normalizeAfterReload` are stubs, and both test files are still 13 `it.todo`. Feature 5 is therefore not implemented yet. Checks: 36 passed, 22 todo; coverage statements 77.98% — `pnpm coverage` fails the 80% threshold; lint 0 errors / 20 warnings; format and build pass. `SavedLocations.tsx`, `SavedLocationItem.tsx`, `SavedLocations.test.tsx` are still untracked.
- **Options considered:** n/a — status check.
- **Decision & justification:** Unresolved (not student's call) — no decision in this step.
- **Concepts explained:** a commit message should describe what the commit actually contains.
- **TODO:** Implement persistence + tests; commit the untracked Saved* files.

## 2026-12-14 — Persistence implemented (review)

- **Did:** Persistence implemented with ChatGPT (not yet committed): `readLocalStorage` — `getItem` + `JSON.parse` into `unknown` inside `try/catch`, returns the value only if the type guard passes, otherwise the fallback (missing key, corrupted JSON, wrong shape, storage unavailable); `useLocalStorage` — writes `JSON.stringify(value)` in an effect keyed on `[key, value]`, write errors caught silently; `savedLocationsStorage.ts` — `isRecord` / `isFiniteNumber` / `isWeatherData` / `isSavedLocation` guards (checks every `SavedLocation` field incl. `units`, `status`, optional `weather` and `error`), `isSavedLocationList`, `normalizeAfterReload` (`loading` → `success` with weather / `idle` without, error cleared, other items keep their reference), `loadSavedLocations`. Tests: 6 for the hook module (incl. unavailable storage via `vi.spyOn(Storage.prototype, …)` and failing `setItem`), 12 for storage helpers. Results: 56 passed, 9 todo; coverage statements 85.6%, branches 88.23%, functions 82.92%, lines 88.23% (threshold met again); `savedLocationsStorage.ts` 100% statements / 96.66% branches. `tsc`, lint (0 errors), format pass. AI review: no critical issues; no `any` / `as`. Notes: validation is all-or-nothing — one invalid item drops the whole list (consistent with "corrupted → empty list", but a `filter` of valid items is an alternative); reading lives in `readLocalStorage` exported from the hook module while the hook itself only writes — the student should be ready to explain why this still satisfies "persistence in a reusable `useLocalStorage` hook" (decision B).
- **Options considered:** n/a — implements the persistence decision (B) logged earlier.
- **Decision & justification:** Follows "Persistence (Feature 5) & per-item refetch (Feature 6) decisions".
- **Concepts explained:** type guards over `unknown` with `Record<string, unknown>`, `Number.isFinite`, spying on `Storage.prototype` to simulate unavailable storage, `vi.restoreAllMocks`.
- **TODO:** Commit persistence + untracked Saved* files; App integration (Save, `useReducer` + lazy init, `useLocalStorage`, `useCallback` callbacks).

## 2026-12-14 — Persistence: defense of design & invalid-data rule

- **Did:** Student explained the persistence design and confirmed the invalid-data rule before App integration.
- **Options considered:** Invalid stored data — drop the whole list vs keep only valid items (`filter(isSavedLocation)`).
- **Decision & justification:** Keep "invalid data → empty list" (student's call, consistent with the corrupted-JSON rule). Design explanation in the student's words: "reading is moved into the `useReducer` lazy initialization to get the saved state immediately during initialization; `useLocalStorage` is responsible for syncing state changes to storage. This way `useReducer` stays the single source of state."
- **Concepts explained:** single source of truth.
- **TODO:** App integration (step 3).

## 2026-12-14 — Saved locations wired into App (review)

- **Did:** Integration prepared with ChatGPT (not yet committed): `App.tsx` — `useReducer(savedLocationsReducer, undefined, loadSavedLocations)` (lazy init), `useLocalStorage(SAVED_LOCATIONS_KEY, locations)`, five `useCallback(..., [])` handlers that only `dispatch` (`handleSave` creates `id: crypto.randomUUID()` and `status: 'success'` outside the reducer), `<SavedLocations>` rendered below the results; `WeatherCard.tsx` — `onSave` prop + Save button; `SavedLocations.tsx` — empty state "No saved locations yet." Results: 56 passed, 9 todo; coverage statements 83.33%, branches 87.5%, functions 74.46%, lines 85.6% (App.tsx 68.75% — save/remove/refresh handlers untested, WeatherCard Save click untested); `tsc`, lint (0 errors), format pass. AI review: no critical issues. Notes: handler parameters `result` / `error` shadow the outer variables of the same name; Save gives no feedback after saving (button stays active; duplicates are silently ignored by the reducer); `crypto.randomUUID()` needs a secure context (HTTPS or localhost) — fine for local dev and HTTPS deploy.
- **Options considered:** n/a — implements the `useReducer`, persistence and `useCallback` decisions logged earlier.
- **Decision & justification:** Follows "Saved locations: state tool decision", "Persistence … decisions" and "callback stability decision".
- **Concepts explained:** empty dependency array is correct because `dispatch` is stable; variable shadowing.
- **TODO:** Commit integration incl. untracked Saved* files; per-item refetch in `SavedLocationItem`; SavedLocations tests; App tests for save/remove/persistence.

## 2026-12-14 — Debug: App tests failing with "Element type is invalid"

- **Did:** Per-item refetch implemented with ChatGPT (`SavedLocationItem` effect, `getErrorMessage` exported from `useWeatherSearch.ts`, 9 SavedLocations tests passing). 8 App tests then failed. AI diagnosed (read-only): the new App test code was written into `src/App.tsx` instead of `src/App.test.tsx`, replacing the component. `src/App.tsx` no longer exports `App` (`tsc`: TS2459 in `App.tsx`, `App.test.tsx`, `main.tsx`), so `<App />` renders `undefined`. The "duplicate" tests come from `App.test.tsx` importing `./App`: that import executes the test code now living in `App.tsx`, registering its 5 tests next to the 3 old ones in `App.test.tsx` (8 failures = 5 + 3). The committed component in `5df2ca9` is intact.
- **Options considered:** n/a — debugging.
- **Decision & justification:** Unresolved (not student's call) — fix pending the student's action: move the new test code into `App.test.tsx`, restore `App.tsx` from `HEAD`.
- **Concepts explained:** reading `tsc` errors first when a runtime error says "got undefined", importing a module executes its top-level code, `git restore` to recover a committed file.
- **TODO:** Apply the fix, rerun `tsc` + tests + coverage, commit refetch.

## 2026-12-14 — Per-item refetch (final review)

- **Did:** Student applied the fix (new App tests moved into `App.test.tsx`, `App.tsx` restored from `HEAD`). Per-item refetch (prepared with ChatGPT): `SavedLocationItem` runs `fetchCurrentWeather` in a `useEffect` only while `status === 'loading'`, with its own `AbortController`, `signal.aborted` checks after `await` and in `catch`, `onRefreshSuccess` with `tempC` normalized via `toCelsius`, `onRefreshError` with `getErrorMessage` (now exported from `useWeatherSearch.ts`); UI shows weather or "No weather data yet.", `<output>` while updating, `role="alert"` on error, Refresh disabled while loading, unique `aria-label`s ("Refresh Lviv (metric)"). Tests: 9 SavedLocations tests (empty state, display, remove/refresh callbacks, loading + disabled, error keeps old weather, refetch success with °F→°C, refetch error, abort on unmount) and App tests for save/remove without duplicates and restore from localStorage. Results: 67/67 pass; coverage statements 92.51%, branches 88.59%, functions 93.75%, lines 95.68%; `tsc`, lint (0 errors), format pass. AI review: no critical issues — stable `useCallback` props keep the effect from re-running on App re-renders, removal during loading aborts via unmount cleanup, StrictMode's double run aborts the first request. Notes: App's refresh handlers (`App.tsx` lines 43, 50, 58) are not exercised by an App-level test; mocks still ignore `AbortSignal`, so a late stale response isn't simulated; `getErrorMessage` lives in a hook module but is used by a component (could move to `src/utils`).
- **Options considered:** n/a — implements the per-item refetch (A) and `useCallback` decisions logged earlier.
- **Decision & justification:** Follows "Persistence (Feature 5) & per-item refetch (Feature 6) decisions" and "callback stability decision".
- **Concepts explained:** label-in-name for `aria-label`, unmount cleanup as cancellation on removal.
- **TODO:** Commit refetch; Feature 7 — Error Boundary decisions.
