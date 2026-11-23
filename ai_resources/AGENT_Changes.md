## 2026-11-23 11:12:56 +01:00

- Updated `mealModel.fetchmeals()` to validate configuration and upstream data, fetch from the configured API on each call, and map all returned meals into the endpoint's meal shape.
- Updated the meal repository to delegate to the meal module rather than duplicate the API request.
- Kept meals out of MongoDB and left tests unchanged.
- The active meal route test passed. Focused checks also passed for mapping multiple meals, no-result responses, and upstream failures.
