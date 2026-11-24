## 2026-11-23 11:12:56 +01:00

- Updated `mealModel.fetchmeals()` to validate configuration and upstream data, fetch from the configured API on each call, and map all returned meals into the endpoint's meal shape.
- Updated the meal repository to delegate to the meal module rather than duplicate the API request.
- Kept meals out of MongoDB and left tests unchanged.
- The active meal route test passed. Focused checks also passed for mapping multiple meals, no-result responses, and upstream failures.

## 2026-11-23 12:56:42 +01:00

- Added `GET /api/meals/:name` with name validation middleware.
- Added controller, service, and repository name lookup handling with case-insensitive substring matching.
- Matching names return HTTP 200; unmatched names return HTTP 404 with the existing JSON error shape.
- Left test files unchanged. Direct valid-route checks passed for both 200 and 404 behavior.

## 2026-11-23 13:15:24 +01:00

- Added `GET /api/meals/category/:category` with category parameter validation.
- Routed category lookup through the meal controller, service, and repository, fetching fresh dishes from the existing upstream API and filtering category names exactly, case-insensitively.
- Existing category matches return HTTP 200; absent categories return HTTP 404 using the existing JSON error shape. Meal lookup does not persist data in MongoDB.
- Updated only the two newest category tests with valid route URLs and an assertion that every returned dish has the requested category.

## 2026-11-24 11:20:33 +01:00

- Added `GET /api/meals/details/:id` before the generic meal-name route and added middleware that returns HTTP 400 for non-numeric IDs.
- Added upstream meal-ID lookup through the existing repository and service flow, reusing the model's meal mapping. Matching details return HTTP 200 in the tested array shape; missing IDs return HTTP 404 with the existing JSON error shape.
- Consolidated meal controller response/error handling into one small helper and delegated each route handler to its service method.
- Kept tests unchanged and used the existing upstream meal API; no meal data is persisted in MongoDB.
- The focused meal route test suite passed (8 tests).
