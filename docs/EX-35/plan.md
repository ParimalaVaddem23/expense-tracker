# EX-35 [EPIC] Add pagination to expenses list API and UI - Implementation plan
- Status: Draft
- Epic: EX-35 (https://parimalavaddem23.atlassian.net/browse/EX-35). Story: EX-36 (https://parimalavaddem23.atlassian.net/browse/EX-36). Subtasks: EX-37 (https://parimalavaddem23.atlassian.net/browse/EX-37), EX-38 (https://parimalavaddem23.atlassian.net/browse/EX-38), EX-39 (https://parimalavaddem23.atlassian.net/browse/EX-39).
- Base branch: develop
- Implementation branch (Phase 4): feat/EX-35-add-pagination-to-expenses

## 1. Scope
Implement limit/offset pagination for `GET /api/expenses` while preserving existing filter and sort behavior.
Update the API response to include pagination metadata (`total`, `limit`, `offset`) plus the current page `items`.
Update the UI to navigate pages (Next/Prev) while preserving current filters and sort.
Update/add automated tests (unit + e2e) to cover pagination query validation, API paging behavior, and UI page navigation.

## 2. Assumptions and open questions
1) **Response shape change (breaking)**: `GET /api/expenses` will change from returning an array to returning an object:
   `{ items: Expense[], total: number, limit: number, offset: number }` (default).
2) **Defaults and bounds**: `limit` defaults to **10** and `offset` defaults to **0**; `limit` must be `1..100`, `offset` must be `>= 0` (default).
3) **Stable sort**: Keep existing stable ordering in SQL (already includes `e.id` as tie-breaker) (default: no changes beyond adding LIMIT/OFFSET).
4) **UI controls**: Add simple Next/Prev buttons plus a small “showing X–Y of Z” text; disable Prev when `offset=0`, disable Next when `offset+limit >= total` (default).
5) **Filters reset pagination**: When user clicks “Apply filters” or “Clear”, reset pagination back to page 1 (`offset=0`) (default).

## 3. Steps per Subtask

### EX-37 [TASK] Add list query validation for limit and offset
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `src/schemas.js` (schema `listQuerySchema`, helper `numericId`) | Extend `listQuerySchema` to accept `limit` and `offset` from querystring. Add parsing similar to `category` (numeric string → number). Add bounds: `limit` int `>0` (and max, per assumptions), `offset` int `>=0`. Apply defaults when omitted. | **Story AC:** “List expenses returns first page with metadata”; “Invalid pagination params return ValidationError”; **Subtask AC:** “Defaults applied”, “Reject invalid” |
| 2 | `tests/unit/schemas.test.js` | Add unit tests that `listQuerySchema` parses valid `limit/offset`, applies defaults, and rejects invalid values (e.g., `limit=-1`, `offset=-1`, non-numeric). | **Story AC:** “Invalid pagination params return ValidationError” (validation behavior backing), “List expenses returns first page…” (defaults) |

### EX-38 [TASK] Update repo and route to return paginated expenses
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `src/repo.js` (function `listExpenses`) | Change signature from `listExpenses({ category, from, to, sort } = {})` to also accept `{ limit, offset }`. Implement SQL `LIMIT ? OFFSET ?` appended to the existing filtered/sorted query. Keep existing stable sort (already adds `e.id`). | **Story AC:** “Pagination preserves filters and sort”; **Subtask AC:** “Different offsets return different slices without duplicates” |
| 2 | `src/repo.js` (new helper inside `createRepo`, e.g., `countExpenses`) | Add a `COUNT(*)` query that matches the same WHERE filters (category/from/to) but **without** limit/offset, returning total rows. | **Story AC:** “List expenses returns first page with metadata”; **Subtask AC:** “total equals count matching filters independent of limit/offset” |
| 3 | `src/routes.js` (route `GET /expenses`) | Update handler to call repo for both `items` and `total`, then return `{ items, total, limit, offset }` from `req.valid.query`. | **Story AC:** “List expenses returns first page with metadata”; “Pagination preserves filters and sort” |
| 4 | `tests/unit/repo.test.js` | Add tests for `listExpenses({ limit, offset })` paging slices and for `total` calculation (via whatever API we choose: either expose a new repo method or return both from `listExpenses`; see open question below). | **Story AC:** “Pagination preserves filters and sort”; **Subtask AC:** “slices without duplicates”; “total independent…” |
| 5 | `tests/e2e/api/expenses.api.spec.js` and `tests/e2e/api/ExpenseClient.js` | Update API tests that assume list is an array (`TC-109`, `TC-110`) to use `body.items`. Add new tests per Story AC: first page metadata present; invalid pagination returns 400 ValidationError; pagination preserves filters (category) for second page. Update `ExpenseClient.list(params)` remains OK, but tests should parse new response shape. | **Story AC:** all three Story scenarios |

### EX-39 [TASK] Add UI pagination controls and update UI tests
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `public/index.html` | Add pagination controls near the expenses table: Prev/Next buttons and a label. Add `data-testid` attributes for testability (e.g., `pager-prev`, `pager-next`, `pager-label`). | **Story AC:** UI can navigate pages |
| 2 | `public/js/main.js` (function `loadExpenses`, plus new state) | Track `limit` and `offset` in module state. Update query building in `loadExpenses()` to include `limit` and `offset`. Update rendering to use `list.items` instead of `list.forEach`. Update empty-state logic to use `list.items.length`. Update Apply/Clear to reset `offset=0`. Wire Prev/Next to adjust offset and call `loadExpenses`. | **Story AC:** “UI can navigate pages while keeping filters and sort applied.” |
| 3 | `tests/e2e/pages/ExpensePage.js` | Add locators and helper methods for pager controls (e.g., `pagerNext`, `pagerPrev`, `pagerLabel`, and `nextPage()/prevPage()`). | Supports Playwright UI AC coverage |
| 4 | `tests/e2e/ui/expenses.ui.spec.js` | Add a new UI test that seeds > `limit` expenses, navigates Next, and asserts displayed rows change while filters remain applied. Update existing tests if they implicitly assume all rows render (they mostly assert specific rows, so ensure test data doesn’t spill to other pages by setting a higher default limit in test or controlling seed count; see open question). | **Story AC:** “UI can navigate pages while keeping filters and sort applied.” |
| 5 | `tests/manual/*` | **Hand to QA (Phase 6)**: If we add new visible pager controls, ensure exploratory QA checks keyboard accessibility/tab order and disabled button states across browsers. | Browser-only behaviors |

## 4. Files

Files to modify (existing)
- `src/schemas.js` (schema `listQuerySchema`)
- `src/repo.js` (function `listExpenses`, add a total count query helper)
- `src/routes.js` (route handler `GET /expenses`)
- `public/index.html` (add pager controls)
- `public/js/main.js` (function `loadExpenses`, add pagination state + handlers)
- `tests/unit/schemas.test.js` (add pagination query parsing tests)
- `tests/unit/repo.test.js` (add pagination behavior tests)
- `tests/e2e/api/expenses.api.spec.js` (update list tests + add pagination scenarios)
- `tests/e2e/pages/ExpensePage.js` (add pager locators/helpers)
- `tests/e2e/ui/expenses.ui.spec.js` (add UI pagination test, adjust any affected tests)

Files to create
- None

## 5. Branch and commits
- Branch: `feat/EX-35-add-pagination-to-expenses`
- Commits (one per Subtask, plus the test commit):
  - `feat(EX-35): validate limit/offset for expenses list` (EX-37)
  - `feat(EX-35): paginate expenses list API with metadata` (EX-38)
  - `feat(EX-35): add UI paging controls for expenses list` (EX-39)
  - `test(EX-35): cover pagination in unit and e2e tests` (final test-focused adjustments if needed)
- One pull request into `develop`.
- `dist/` is never committed.

## 6. Risks
1) **Breaking API change for list response shape**  
   - Where: `src/routes.js` (`GET /expenses`), `public/js/main.js`, `tests/e2e/api/expenses.api.spec.js`  
   - Mitigation: Update all internal consumers (UI + tests) in same PR; consider documenting in `README.md` later (out of scope for this plan unless requested).
2) **UI test flakiness due to paging defaults** (tests expecting an item might land on another page)  
   - Where: `tests/e2e/ui/expenses.ui.spec.js`, `public/js/main.js` default `limit`  
   - Mitigation: Keep default limit high enough for existing tests *or* ensure tests seed <= limit unless explicitly testing pagination.
3) **COUNT query divergence from list filters** (total not matching items query)  
   - Where: `src/repo.js` (where clause construction for list vs count)  
   - Mitigation: Build WHERE clause and params once and reuse for both list and count SQL.
