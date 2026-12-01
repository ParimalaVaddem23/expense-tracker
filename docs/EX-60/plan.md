# EX-60 [EPIC] Enable category management from the UI - Implementation plan
- Status: Draft
- Epic: EX-60 (https://parimalavaddem23.atlassian.net/browse/EX-60). Story: EX-61 (https://parimalavaddem23.atlassian.net/browse/EX-61). Subtasks: EX-62 (https://parimalavaddem23.atlassian.net/browse/EX-62), EX-63 (https://parimalavaddem23.atlassian.net/browse/EX-63), EX-64 (https://parimalavaddem23.atlassian.net/browse/EX-64).
- Base branch: develop
- Implementation branch (Phase 4): feat/EX-60-enable-category-manage

## 1. Scope
Implement a “create category” user flow in the existing single-page UI:
- Add UI controls to enter a new category name and submit it.
- Wire the UI to the existing API endpoints `POST /api/categories` and `GET /api/categories`.
- On successful category creation, refresh category dropdowns and allow selecting/using the new category when adding an expense.
- Handle validation errors (400) and duplicates (409 “Category already exists”) and display them to the user.
- Add Playwright UI automation covering successful creation + duplicate handling.

## 2. Assumptions and open questions
1) UI placement: category creation controls are inline near the existing expense “Category” select (default).
2) Error display: reuse the existing `data-testid="form-error"` error box for category-create errors (default).  
   (Alternative would be adding a separate error box for category creation.)
3) Duplicate behavior: on 409 from `POST /api/categories`, UI shows the server message “Category already exists” (default, matches `src/routes.js`).
4) Successful create behavior: after creating a category, the UI refreshes categories via `loadCategories()` and selects the newly created category in `data-testid="category-select"` (default).
5) Case sensitivity: rely on current DB uniqueness behavior (SQLite UNIQUE on `categories.name`), no normalization beyond `.trim()` (default, matches `src/schemas.js`).

## 3. Steps per Subtask

### EX-62 [TASK] Add category creation controls to the UI
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `public/index.html` (expense form section) | Add a “New category” text input and an “Add category” button near the existing category select. Add stable `data-testid` values (e.g., `new-category-input`, `add-category-btn`). | Scenario 1 (“When I create a category named ‘Pets’…”) |
| 2 | `public/index.html` (optional, if not reusing `form-error`) | If assumption #2 changes, add a dedicated error element for category creation (e.g., `data-testid="category-error"`). | Scenario 2 (duplicate error display) |
| 3 | `public/css/styles.css` (optional) | Minor layout tweaks if needed so the new input/button align with existing `.form` grid. | Both scenarios (usability only) |

### EX-63 [TASK] Implement create category call and refresh dropdowns
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `public/js/main.js` (new function, near `loadCategories`) | Add `async function createCategory()` that reads `new-category-input`, trims it, and calls `api('/categories', { method:'POST', body: JSON.stringify({ name }) })`. | Scenario 1 |
| 2 | `public/js/main.js` (function `init`) | Wire `add-category-btn` click handler to call `createCategory()`; keep existing `init()` order (set month, `loadCategories()`, etc.). | Scenario 1 |
| 3 | `public/js/main.js` (function `createCategory`) | On success (201): call `await loadCategories()` and set `$('category-select').value` to the newly created category id (returned by API). Clear the new-category input. | Scenario 1 (“Then ‘Pets’ appears… When I add an expense with category ‘Pets’…”) |
| 4 | `public/js/main.js` (function `createCategory` + error handling) | On error: call existing `showError(err)` so that for 409 it shows `err.message` (“Category already exists”) and for 400 it shows `err.details[].message`. | Scenario 2 |
| 5 | `public/js/main.js` (function `showError` if needed) | If category-create errors should not overwrite expense form errors, adjust error rendering strategy (only if assumption #2 changes). | Scenario 2 |

Notes:
- No backend changes are required: `POST /api/categories` already exists in `src/routes.js` (createRouter) and uses `categorySchema` in `src/schemas.js`.

### EX-64 [TASK] Add Playwright UI tests for category create and duplicates
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `tests/e2e/pages/ExpensePage.js` (class `ExpensePage` constructor) | Add locators for the new UI elements (e.g., `this.newCategoryName = page.getByTestId('new-category-input')`, `this.addCategoryBtn = page.getByTestId('add-category-btn')`). | Both scenarios |
| 2 | `tests/e2e/pages/ExpensePage.js` (new method) | Add helper `async createCategory(name)` that fills input and clicks add; optionally waits for dropdown to include the label. | Scenario 1 |
| 3 | `tests/e2e/ui/expenses.ui.spec.js` (new test case) | Add a UI test: create category “Pets”, verify it appears in the category dropdown, then add an expense with category “Pets” and assert the row shows category “Pets”. Tag with `@EX-61`. | Scenario 1 |
| 4 | `tests/e2e/ui/expenses.ui.spec.js` (new test case) | Add a UI test: attempt to create “Food” again and assert the error box contains “Category already exists” and the dropdown does not show duplicates. Tag with `@EX-61`. | Scenario 2 |
| 5 | `tests/e2e/api/expenses.api.spec.js` (no change expected) | Keep API duplicate coverage (TC-112) as-is; story requires UI tests, not new API tests. | N/A |

Hand to QA (Phase 6):
- None required beyond running UI flows in browser; the acceptance scenarios are fully automatable with Playwright.

## 4. Files

Files to modify (existing):
- `public/index.html`
- `public/js/main.js`
- `public/css/styles.css` (optional; only if layout needs adjustment)
- `tests/e2e/pages/ExpensePage.js`
- `tests/e2e/ui/expenses.ui.spec.js`

Files to create:
- None

## 5. Branch and commits
- Branch: `feat/EX-60-enable-category-manage`
- Commits (one per Subtask, plus the test commit):
  - `feat(EX-60): add category creation controls to UI` (EX-62)
  - `feat(EX-60): wire UI to create categories and refresh dropdowns` (EX-63)
  - `test(EX-60): cover category create and duplicate in UI e2e` (EX-64)
- One pull request into `develop`.
- `dist/` is never committed (not used in this repo).

## 6. Risks
1) Risk: UI error handling conflicts (category-create errors overwrite expense form errors).  
   - Where: `public/js/main.js` (`showError`, new `createCategory`)  
   - Mitigation: If this becomes confusing, introduce a dedicated error element for category creation and route errors accordingly (ties to assumption #2).
2) Risk: Race/flakiness when asserting the new category is in the dropdown immediately after creation.  
   - Where: `tests/e2e/ui/expenses.ui.spec.js`, `tests/e2e/pages/ExpensePage.js`  
   - Mitigation: After clicking “Add category”, wait for the `category-select` to contain the new option label before selecting it / proceeding.
3) Risk: Duplicate detection expectations differ from SQLite behavior (case sensitivity).  
   - Where: Backend uniqueness is `categories.name UNIQUE` in `src/db.js`, error surfaced by `src/routes.js`  
   - Mitigation: Keep tests aligned with current behavior (duplicate “Food” exact-case), avoid assuming case-insensitive uniqueness unless requirements change.
