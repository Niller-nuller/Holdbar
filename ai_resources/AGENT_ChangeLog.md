## 2026-11-23 10:45:44 +01:00

- Added `GET /api/meals` backed by a fresh request to the configured third-party API.
- Added meal route, controller, service, and repository layers; dotenv configuration is loaded by the app so the API URL is available during tests and server startup.
- Added explicit responses for missing/invalid API configuration and upstream request/response failures. Meals are not stored in MongoDB.
- The endpoint passed mocked success/error smoke tests and a live request to the configured API (HTTP 200). The supplied Vitest test remains unchanged and currently fails before the request because it default-imports the `{ app, mongoose }` export object.