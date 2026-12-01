# EX-45 [EPIC] Enable filter-aligned expense summary - Implementation plan
- Status: Draft
- Epic: EX-45 (https://parimalavaddem23.atlassian.net/browse/EX-45). Story: EX-46 (https://parimalavaddem23.atlassian.net/browse/EX-46). Subtasks: EX-47 (https://parimalavaddem23.atlassian.net/browse/EX-47), EX-48 (https://parimalavaddem23.atlassian.net/browse/EX-48), EX-49 (https://parimalavaddem23.atlassian.net/browse/EX-49).
- Base branch: develop
- Implementation branch (Phase 4): feat/ex-45-enable-filter-aligned-

## 1. Scope
Implement “filter-aligned” monthly summary so that:
- `GET /api/summary` supports optional filters (`category`, `from`, `to`) in addition to required `month`.
- Validation rejects invalid summary filter input (notably `from > to`) with a 400 `ValidationError`.
- The UI summary refreshes when the user applies or clears filters, and uses the same filter values as the list.
- Tests are updated/added to cover filtered summary and invalid date ranges.

Scope is limited to what EX-46 and subtasks EX-47/48/49 describe.

## 2. Assumptions and open questions
1) Should `/api/summary` be extended (same endpoint) rather than creating a new endpoint?  
   - Default: extend existing `GET /api/summary` (matches Story text and current OpenAPI path in `src/openapi.js`).

2) Should invalid range `from > to` return 400 rather than returning an empty summary?  
   - Default: return 400 `{ error: "ValidationError", details: [...] }` (consistent with `validate()` in `src/routes.js`).

3) When a filter is applied, should the summary still be constrained to the requested `month` in addition to `from/to`?  
   - Default: yes—`month` is always required and is always applied; `from/to` further narrow within that month (prevents “month=2026-11 but from=2026-12-01” ambiguity).

4) UI behavior: update summary only on “Apply filters” and “Clear” clicks (not on each input change)?  
   - Default: apply/clear only (minimal behavior change; matches EX-46 defaults).

## 3. Steps per Subtask

### EX-47 [TASK] Extend summary query validation for optional filters
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `src/schemas.js` (schema `summaryQuerySchema`; helpers `isoDate`, `numericId`) | Extend `summaryQuerySchema` to accept optional `category` (use `numericId.optional()`), optional `from`/`to` (use `isoDate.optional()`), and add a cross-field refinement enforcing `from <= to` when both exist. | Story AC: “Invalid date range is rejected” |
| 2 | `tests/unit/schemas.test.js` (describe block `summaryQuerySchema`) | Add unit tests proving: (a) accepts `{month, category}`; (b) accepts `{month, from, to}` valid; (c) rejects `{month, from, to}` where `from > to` with `success=false`. | Story AC: “Invalid date range is rejected” |

### EX-48 [TASK] Update repository and route to compute filtered summary
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `src/repo.js` (function `summary(month)`) | Change signature to accept an object: `summary({ month, category, from, to })`. Build SQL WHERE conditions similar to `listExpenses` but for summary: always include `substr(e.expense_date,1,7)=?`, and optionally include `e.category_id=?`, `e.expense_date>=?`, `e.expense_date<=?`. Keep current grouping and ordering (`GROUP BY c.id ORDER BY total DESC`). | Story AC: “Summary reflects category filter” |
| 2 | `src/routes.js` (route `r.get('/summary', ...)`) | Update handler to call `repo.summary(req.valid.query)` instead of `repo.summary(req.valid.query.month)`. Keep existing `validate(summaryQuerySchema,'query')` middleware. | Both Story AC scenarios (enables filters and ensures schema validation runs) |
| 3 | `src/openapi.js` (`paths['/api/summary']`) | Update OpenAPI parameters list to include optional `category` (integer), `from` (date), `to` (date), keeping `month` required. | Story deliverable: “Updated API documentation” |
| 4 | `tests/unit/repo.test.js` (tests around `repo.summary`) | Add unit test coverage for filtered summary, e.g. create Food + Travel expenses in month, call `repo.summary({ month:'2026-11', category: <travelId> })` and assert total/count/byCategory only reflect that category. | Story AC: “Summary reflects category filter” |
| 5 | `tests/e2e/api/ExpenseClient.js` (method `summary(month)`) | Update helper method signature to accept either `(month, params)` or a single params object; ensure it can pass `category/from/to` via `request.get('/api/summary', { params })`. (Plan-level contract only; implementer decides exact signature.) | Supports e2e API test updates |
| 6 | `tests/e2e/api/expenses.api.spec.js` (test `TC-113` and add new coverage) | Add new API test for filtered summary (matching Story AC) and add a test for invalid range returning 400 `ValidationError`. Update existing `TC-113` if needed to still pass with new response shape (should remain unchanged). | Both Story AC scenarios |

### EX-49 [TASK] Update UI to refresh summary when filters change
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `public/js/main.js` (function `loadSummary`) | Extend summary request building to include optional filter params from the same controls used by `loadExpenses`: `filter-category`, `filter-from`, `filter-to`. Keep `month` required via `month-input`. Example contract: build `URLSearchParams` with `month`, plus optional `category/from/to`. | Indirectly supports “Summary reflects category filter” (via UI) |
| 2 | `public/js/main.js` (handlers in `init()`: `apply-filter`, `clear-filter`) | Change `apply-filter` to call `refresh()` (or `Promise.all([loadExpenses(), loadSummary()])`) instead of only `loadExpenses()`. Change `clear-filter` to call the same combined refresh after resetting filters (currently only calls `loadExpenses()`). | Story deliverable: “Frontend: summary refreshes on Apply/Clear filters.” |
| 3 | `tests/e2e/ui/expenses.ui.spec.js` (extend `TC-006` or add new test) | Add UI test that applies a category filter and asserts `summary-total` and/or `summary-category` chips update to match filtered results. Tag with `@EX-46` for traceability (per README “Traceability”). | Story AC (UI-level confirmation) |
| 4 | `tests/manual/filter-and-summary.feature` | Hand to QA (Phase 6): add a new manual scenario or extend `@TC-006` describing that applying a category filter updates summary accordingly. | Hand to QA (browser behavior) |

Notes:
- Any browser-only verification beyond Playwright automation is “hand to QA (Phase 6)” (manual Gherkin update above).

## 4. Files

Files to modify (all exist on `develop` and were read):
- `src/schemas.js` (update `summaryQuerySchema`)
- `src/repo.js` (update `summary(...)`)
- `src/routes.js` (update `/summary` handler)
- `src/openapi.js` (document new query params)
- `public/js/main.js` (update `loadSummary`, apply/clear handlers)
- `tests/unit/schemas.test.js` (new schema tests)
- `tests/unit/repo.test.js` (new repo summary tests)
- `tests/e2e/api/ExpenseClient.js` (support summary filters)
- `tests/e2e/api/expenses.api.spec.js` (API tests for filtered summary + invalid range)
- `tests/e2e/ui/expenses.ui.spec.js` (UI test for summary + filters)
- `tests/manual/filter-and-summary.feature` (manual scenario update; Phase 6 reference)

Files to create:
- None

## 5. Branch and commits
- Branch (Phase 4 implementation): `feat/ex-45-enable-filter-aligned-`  *(slug truncated to 30 chars per instructions; see open question below if you want a different slug)*

- Commits (one per Subtask, plus test adjustments as needed):
  - `feat(EX-45): validate summary filter query` (implements EX-47)
  - `feat(EX-45): support filtered monthly summary in API` (implements EX-48)
  - `feat(EX-45): refresh summary on apply/clear filters` (implements EX-49)
  - `test(EX-45): cover filtered summary (unit + e2e)` (if tests are separated; otherwise include tests within each subtask commit)

- One pull request into `develop`.
- `dist/` is never committed.

## 6. Risks
1) Risk: Inconsistent meaning of `month` vs `from/to` could produce surprising results if `from/to` are outside the month.  
   - Where: `src/schemas.js` (`summaryQuerySchema`), `src/repo.js` (`summary` SQL)  
   - Mitigation: Keep `month` always applied; optionally add schema refinement to ensure `from/to` (if provided) start with the same `YYYY-MM` as `month` (only if required—currently an open question).

2) Risk: UI and API drift (filters used in list but not summary or vice versa).  
   - Where: `public/js/main.js` (`loadExpenses`, `loadSummary`)  
   - Mitigation: Use the same DOM inputs and param names for both functions; consider a small helper that builds query params once (implementation detail).

3) Risk: Playwright UI test flakiness due to async refresh after applying filters.  
   - Where: `tests/e2e/ui/expenses.ui.spec.js`  
   - Mitigation: Assert using Playwright’s auto-waiting locators (`toHaveText`, `toHaveCount`) after filter apply; avoid arbitrary timeouts.
