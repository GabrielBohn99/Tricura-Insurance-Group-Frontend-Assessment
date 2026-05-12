# Policy Dashboard

A single-page React Router dashboard for exploring and managing insurance policies.

## Setup

Install dependencies:

```bash
pnpm install
```

Run the development server:

```bash
pnpm run dev
```

The app usually runs at `http://localhost:5173`. If that port is busy, Vite will choose the next available port.

By default, API requests are made against the mock API at `http://localhost:4000`, matching the assessment OpenAPI server. To point the dashboard at a different backend, create an `.env` file:

```bash
VITE_API_BASE_URL=http://localhost:4000
```

Then make sure the backend exposes:

- `GET /policies`
- `GET /policies/:id`
- `POST /policies`
- `PATCH /policies/:id`
- `DELETE /policies/:id`

## Scripts

```bash
pnpm run dev
pnpm run test
pnpm run typecheck
pnpm run build
```

## Tests

The test suite uses Vitest, React Testing Library, `@testing-library/jest-dom`, and `user-event`.

Run it with:

```bash
pnpm run test
```

Current coverage focuses on user-visible policy behavior:

- `PolicyDetails` renders backend-provided missing/expired compliance counts.
- `PolicyDetails` fires the edit action from the compliance section.
- `PolicyDialog` supports free-text pending review types.
- `PolicyDialog` can add and remove pending review rows.

## Assumptions

- The `/policies` endpoint supports pagination and filter query params such as `page`, `limit`, `search`, `region`, `effectiveDateFrom`, `effectiveDateTo`, `premiumMin`, `premiumMax`, `claimsTotalMin`, `claimsTotalMax`, `reimbursementRiskMin`, and `reimbursementRiskMax`.
- The list response may be an array or an envelope with `items`, `data`, `results`, or `policies`; the API client normalizes these shapes.
- Policy detail data owns nested `account`, `renewal`, `financials`, and `compliance.pendingReviews` fields.
- The backend does not return the overall risk label, so the UI derives it from `financials.reimbursementRisk`:
  - High: `r >= 0.70`
  - Medium: `0.40 <= r < 0.70`
  - Low: `r < 0.40`

## Decisions And Tradeoffs

- URL search params are the source of truth for search, filters, pagination, selected policy, and open modal state. This keeps the single-page app shareable and recoverable after refresh.
- Data fetching is isolated in `app/lib/policies.ts`; UI components receive normalized policy objects and derived risk helpers.
- Expanded row details are fetched only when a row is selected, avoiding duplicate detail requests during normal list browsing.
- The create/edit form sends the nested policy payload expected by the mock API, including compliance counts and pending review records.
- I avoided adding state/query libraries for this small app. With more endpoints or concurrent mutations, I would likely introduce TanStack Query for caching, request dedupe, optimistic updates, and invalidation.

## Performance Considerations

- The list endpoint is paginated with `page` and `limit`, so the UI only renders the active page instead of loading the full policy book.
- Row detail data is fetched lazily when a policy is expanded. The list view uses the lightweight list payload and avoids fetching nested compliance data for every row up front.
- URL-derived state is memoized from `URLSearchParams`, which keeps filter parsing stable across renders until the URL actually changes.
- Network errors are isolated by surface. A detail request can fail without collapsing the list, and a list request can preserve the previous data while the next request is loading.
- The API adapter normalizes backend responses once at the boundary. Components receive a consistent shape, which keeps render logic simple and avoids repeated response-shape checks throughout the tree.
- Risk labels are derived locally from `reimbursementRisk`, while compliance missing/expired counts are displayed from backend-provided fields. This avoids sending extra display labels while still respecting server-owned compliance totals.
- After create/edit/delete, the page refreshes the list and updates selected detail state immediately from the mutation response. This prevents stale edit modals without forcing a full page reload.
- I did not add a client cache library for this assessment-sized surface. If the app grew, TanStack Query would be a strong next step for request deduplication, cache invalidation, optimistic updates, retries, and background refresh.

## With More Time

- Add more tests for API normalization, risk classification, and URL state behavior.
- Add optimistic mutation flows with rollback for create/edit/delete.
- Add column sorting and saved filter presets.
