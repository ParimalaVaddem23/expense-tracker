# EX-50 [EPIC] Validate filter query ranges consistently across endpoints - Implementation plan
- Status: Draft
- Epic: EX-50 (https://parimalavaddem23.atlassian.net/browse/EX-50). Story: EX-51 (https://parimalavaddem23.atlassian.net/browse/EX-51). Subtasks: EX-52 (https://parimalavaddem23.atlassian.net/browse/EX-52), EX-53 (https://parimalavaddem23.atlassian.net/browse/EX-53), EX-54 (https://parimalavaddem23.atlassian.net/browse/EX-54).
- Base branch: develop
- Implementation branch (Phase 4): feat/ex-50-validate-filter-query-rang

## 1. Scope
Implement server-side validation for `GET /api/expenses` so that when both `from` and `to` query parameters are provided and `from > to`, the API returns HTTP 400 with the existing `ValidationError` structure.
Add automated test coverage (unit + Playwright API, and optionally UI) for this invalid-range behavior.

No other endpoint behavior changes.

## 2. Assumptions and open questions
1) Should `GET /api/expenses` reject `from > to` with 400 instead of returning an empty list?
   - Default: Yes (match `/api/summary` behavior).
2) Should the error message and field path exactly match the existing summary range validation?
   - Default: Yes; message `"from date must be on or before to date"` and `field: "from"`.
3) Should we add a Playwright UI check that the filter Apply flow surfaces the validation error in `data-testid="form-error"`?
   - Default: Yes (since `public/js/main.js` already routes filter errors to `showError()`).
4) Any OpenAPI updates?
   - Default: No, unless the current `/api/expenses` documentation explicitly claims all date ranges are accepted. (No OpenAPI change is required by the Story text.)

## 3. Steps per Subtask

### EX-52 [TASK] Add list query range refinement to listQuerySchema
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `src/schemas.js` (schema `listQuerySchema`; reference pattern `summaryQuerySchema`) | Add a cross-field `.refine((q) => !q.from || !q.to || q.from <= q.to, { message: 'from date must be on or before to date', path: ['from'] })` to `listQuerySchema`. | Story AC: “List expenses rejects an invalid date range” |
| 2 | `src/routes.js` (middleware `validate`; route `r.get('/expenses', ...)`) | No logic change expected; verify that `validate(listQuerySchema,'query')` returns 400 with `details[{field:'from', message:'...'}]` for invalid range due to new schema refine. | Story AC: “List expenses rejects an invalid date range” |

### EX-53 [TASK] Add unit tests for invalid list query range
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `tests/unit/schemas.test.js` (add import for `listQuerySchema`; add a new `describe('listQuerySchema', ...)`) | Add tests: (a) accepts `{ from:'2026-11-01', to:'2026-11-30' }`; (b) rejects `{ from:'2026-11-30', to:'2026-11-01' }` and asserts first issue has `message === 'from date must be on or before to date'` and `path === ['from']`. | Story AC: “List expenses rejects an invalid date range”; “List expenses accepts a valid date range” |

### EX-54 [TASK] Add Playwright coverage for invalid list range
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `tests/e2e/api/expenses.api.spec.js` (near `TC-111: invalid query params are rejected`) | Add a new test case (e.g. `TC-116`) calling `api.list({ from: '2026-11-30', to: '2026-11-01' })` and asserting: status 400, body `error === 'ValidationError'`, and `details` contains `{ field: 'from', message: 'from date must be on or before to date' }`. | Story AC: “List expenses rejects an invalid date range” |
| 2 | `tests/e2e/ui/expenses.ui.spec.js` (new test case) | Add a UI test that sets filters `from=2026-11-30`, `to=2026-11-01` using `expensePage.filterBy({ from, to })`, then asserts `expensePage.formError` is visible and contains `from date must be on or before to date`. (No need to create any expenses.) | Story AC: “List expenses rejects an invalid date range” |
| 3 | `tests/e2e/pages/ExpensePage.js` (method `filterBy`) | No change required (already supports `from`/`to` + Apply click). Only adjust if the test needs different behavior. | Supports UI AC coverage |

Hand to QA (Phase 6):
- None required (behavior is covered via API + UI Playwright automation).

## 4. Files

Files to modify (all exist on `develop` and were read in Phase 2):
- `src/schemas.js` (update `listQuerySchema`)
- `tests/unit/schemas.test.js` (add listQuerySchema tests)
- `tests/e2e/api/expenses.api.spec.js` (add invalid range API test)
- `tests/e2e/ui/expenses.ui.spec.js` (add invalid range UI test, if Assumption #3 remains default)

Files to create:
- None

## 5. Branch and commits
- Branch: feat/ex-50-validate-filter-query-rang
- Commits (one per Subtask, plus the test commit if you prefer to separate):
  - `feat(EX-50): validate expense list query range` (implements EX-52)
  - `test(EX-50): add unit coverage for list query range` (implements EX-53)
  - `test(EX-50): add e2e coverage for invalid list range` (implements EX-54)
- One pull request into `develop`.
- `dist/` is never committed.

## 6. Risks
1) Risk: Error contract mismatch between Zod issue `path` and API `details[].field`.
   - Where: `src/routes.js` (`validate()` maps `i.path.join('.')`); `src/schemas.js` (refine path `['from']`)
   - Mitigation: Ensure refine uses `path: ['from']` (not `['query','from']`) and assert `field === 'from'` in tests.
2) Risk: UI test flakiness if filter apply triggers multiple async loads.
   - Where: `public/js/main.js` (`refresh()`), `tests/e2e/ui/expenses.ui.spec.js`
   - Mitigation: Use Playwright’s auto-waiting assertions (`await expect(expensePage.formError).toBeVisible()` + `toContainText`), avoid arbitrary timeouts.
3) Risk: Existing tests rely on “invalid ranges return empty list” behavior (if any were implicitly doing so).
   - Where: Potentially `tests/e2e/api/expenses.api.spec.js` (`TC-109` date range usage), app clients
   - Mitigation: Only reject when both `from` and `to` are present and `from > to`; valid ranges and single-ended ranges remain unchanged.
