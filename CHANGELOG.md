# Decision log — Weather Dashboard (Task 1)

## 2026-12-14 — Planning, Open-Meteo, component tree & search state placement

- **Did:** Reviewed TASK.md and project state (Feature 1 setup already in place). Studied Open-Meteo: two-step flow — Geocoding API (city → coordinates), then Forecast API (coordinates → current weather). Sketched component tree: App → SearchBar, WeatherCard, SavedLocations → SavedLocationItem.
- **Options considered:** Search state (`city` + `units`) inside SearchBar (exposes `onSearch(city, units)`) vs lifted to App (controlled via props). Criteria: who needs the values and when, testing SearchBar in isolation, prop count, where units come from when saving. Reading: react.dev — Sharing State Between Components, useState.
- **Decision & justification:** Option A — state lives in SearchBar, "because App needs these values only after Search is pressed, not while typing." Empty/whitespace input shows "Please enter a city name" and sends no request.
- **Concepts explained:** API, endpoint, query parameters, JSON, HTTP status codes, geocoding; component decomposition, props / callback props, controlled input, form submit + preventDefault, lifting state up.
- **TODO:** Implement SearchBar; describe API response types; decide how `tempC` relates to imperial units.
