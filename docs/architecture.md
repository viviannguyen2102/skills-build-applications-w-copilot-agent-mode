# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Use React Router pages and the shared API client to render loading, empty, success, and accessible error states.
- Logic tier decision: Keep Express routes thin and put validation and API behavior in explicit TypeScript services.
- Data tier decision: Define Mongoose required fields and stable, idempotent seed records in the existing models and seed script.
- Activity tracking approach: Validate ObjectIds and existing references before creating; compute points and set `occurredAt`.
- Team management approach: Require `name`, preserve `mascot`, and default `members` to an empty array.
- Leaderboard approach: Aggregate activity points by team, sort descending, and assign 1-based ranks.
- Workout suggestions approach: Match the user by email, then rank workouts by recent activity type or fitness goal and explain the match.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — verifies schemas and idempotent seeded fixtures.
- API command: `npm run test:api --prefix octofit-tracker/backend` — verifies the four `/api/*` capabilities and deliberate 4xx responses.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — verifies fetching, content, loading, empty, and error states.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — catches TypeScript and route/service type failures.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — verifies the React app and production bundle compile.
