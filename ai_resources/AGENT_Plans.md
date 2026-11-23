## 2026-11-23 10:45:44 +01:00 — Fresh meals endpoint

- Implement only `GET /api/meals`, fetching fresh data from the `URL` environment variable.
- Add a meal-specific route, controller, service, and external API repository; do not persist meal data in MongoDB.
- Validate the active route test without changing it unless explicitly approved. The current default import does not match the app's named exports, so ask before modifying the test.

## 2026-11-23 11:12:56 +01:00 — Meal module integration

- Integrate `mealModel.fetchmeals()` into the existing repository → service → controller → route flow for the active `GET /api/meals` test.
- Return all upstream meals as mapped objects, with an empty array when none are returned. Keep requests fresh and do not persist meals in MongoDB.
- Preserve test files; validate the route and error handling and record changes in `AGENT_Changes.md`.

## 2026-11-23 12:53:04 +01:00 — Meal name lookup tests

- Implement only the two most recent meal-name cases: `GET /api/meals/:name` must return 200 for a matching name and 404 when no dish matches.
- Ignore the first all-meals test and unrelated comments.
- Add name validation middleware and follow routes -> controller -> service -> repository -> model flow.
- Filter upstream meals case-insensitively by name substring, while preserving existing 500/502 handling and keeping meals out of MongoDB.
- Keep test files unchanged unless a test URL correction is explicitly approved.