# EX-55 [EPIC] Enable category management from the UI - Implementation plan
- Status: Draft
- Epic: EX-55 (https://parimalavaddem23.atlassian.net/browse/EX-55). Story: EX-56 (https://parimalavaddem23.atlassian.net/browse/EX-56). Subtasks: EX-57 (https://parimalavaddem23.atlassian.net/browse/EX-57), EX-58 (https://parimalavaddem23.atlassian.net/browse/EX-58), EX-59 (https://parimalavaddem23.atlassian.net/browse/EX-59).
- Base branch: develop
- Implementation branch (Phase 4): feat/ex-55-enable-category-managemen

## 1. Scope
Add a “create category” capability to the existing Expense Tracker page UI.
Users can type a category name, submit it, and then see the new category appear in the category dropdown and be selected for the expense form.
Handle backend responses for category creation:
- 201 Created: refresh categories and auto-select the newly created category
- 409 Conflict: show “Category already exists”
- 400 ValidationError: show validation messages

Add Playwright UI test coverage for:
- Creating a new category (“Pets”) and using it
- Attempting to create a duplicate (“Food”) and seeing the conflict error

## 2. Assumptions and open questions
1) Where to display category-creation errors: reuse the existing form error box (`data-testid="form-error"`) or add a separate one (default: add a separate error box for category creation to avoid mixing expense validation errors with category errors).
2) Case-insensitive duplicates: treat “food” and “Food” as duplicates (default: yes, implement client-side precheck by comparing lowercased names from `GET /api/categories`; no API/DB change).
3) After successful creation, the new category is auto-selected in the expense form category dropdown (`data-testid="category-select"`) (default: yes).
4) New controls use stable Playwright selectors via `data-testid` and will be added to the existing `ExpensePage` POM (default: yes).
5) Tests should not assert exact server error payload shape beyond visible UI messages (default: assert UI text contains “Category already exists” / validation wording, not exact JSON).

## 3. Steps per Subtask

### EX-57 [TASK] Add category creation UI controls and test IDs
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `public/index.html` (Add expense section) | Add a small “Add category” UI block near the existing Category dropdown: an input for category name and a button to submit. Add `data-testid` attributes (e.g., `new-category-input`, `add-category-btn`). | “Create a new category and use it for an expense” |
| 2 | `public/index.html` | Add a dedicated error element for category creation (e.g., `<p class="error" data-testid="category-error" hidden></p>`). | Both scenarios (error vs success) |
| 3 | `public/css/styles.css` | If needed, reuse existing `.form` grid styling; optionally add a small helper class (only if layout breaks) while keeping existing look-and-feel. | N/A (UX support) |

### EX-58 [TASK] Implement frontend POST /api/categories and refresh dropdowns
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `public/js/main.js` (new functions: `showCategoryError`, `clearCategoryError`) | Implement category-specific error display using `data-testid="category-error"` (do not reuse `showError`, which targets `form-error`). | Duplicate category scenario; validation scenario if encountered |
| 2 | `public/js/main.js` (function `loadCategories`) | Adjust to store the fetched categories in a module-level variable (e.g., `let cachedCategories = []`) so we can do a case-insensitive duplicate precheck before POST. | Duplicate category scenario (client-side prevention) |
| 3 | `public/js/main.js` (new function: `createCategory`) | Read `new-category-input`, trim it, and: (a) if empty, show a validation message; (b) if case-insensitive match exists in cached categories, show “Category already exists” without calling API; else call `api('/categories', { method:'POST', body: JSON.stringify({ name }) })`. | Both scenarios |
| 4 | `public/js/main.js` (function `createCategory`) | On 201: call `loadCategories()` then set `$('category-select').value` to the newly created category id returned by the API, and clear the category input. | “Pets appears in dropdown” + “Pets is selected” |
| 5 | `public/js/main.js` (function `createCategory` error handling) | Catch API errors: if 409 show err.message; if 400 ValidationError join messages similar to `showError`; otherwise show generic. | Duplicate category scenario |
| 6 | `public/js/main.js` (function `init`) | Wire button click: `$('add-category-btn').onclick = createCategory`. | Both scenarios |

### EX-59 [TASK] Add Playwright UI coverage for category creation flow
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `tests/e2e/pages/ExpensePage.js` (constructor) | Add locators for the new UI: `newCategoryName`, `addCategoryBtn`, `categoryError`. | Both scenarios (drives UI) |
| 2 | `tests/e2e/pages/ExpensePage.js` (new helper method `createCategory(name)`) | Fill category name input and click add button; return control to tests (no hard waits; rely on UI expectations). | Both scenarios |
| 3 | `tests/e2e/ui/expenses.ui.spec.js` (new test case) | Add test: create category “Pets”; expect it appears in category dropdown options and is selected; optionally add an expense using “Pets” to confirm it’s usable. | “Create a new category and use it for an expense” |
| 4 | `tests/e2e/ui/expenses.ui.spec.js` (new test case) | Add test: attempt to create “Food” and assert `category-error` shows “Category already exists”. | “Creating a duplicate category shows a conflict error” |

Hand to QA (Phase 6):
- Visual placement/layout of the “Add category” controls across narrow screens (since existing CSS uses responsive grid; but functional flow will be automated via Playwright).

## 4. Files
Files to modify:
- `public/index.html`
- `public/css/styles.css`
- `public/js/main.js`
- `tests/e2e/pages/ExpensePage.js`
- `tests/e2e/ui/expenses.ui.spec.js`

Files to create:
- None

## 5. Branch and commits
- Branch: `feat/ex-55-enable-category-managemen`
- Commits (one per Subtask, plus the test commit):
  - `feat(EX-55): add category creation controls to UI` (implements EX-57)
  - `feat(EX-55): create category from UI and refresh selects` (implements EX-58)
  - `test(EX-55): cover category creation and duplicate error in UI e2e` (implements EX-59)
- One pull request into `develop`.
- `dist/` is never committed.

## 6. Risks
1) Risk: Case-insensitive duplicate handling may diverge between UI and API (API currently relies on SQLite UNIQUE constraint; behavior can be case-sensitive depending on collation).  
   - Where: `public/js/main.js` (`createCategory`, `loadCategories`)  
   - Mitigation: Implement UI-level case-insensitive precheck against `GET /api/categories`; still handle 409 from server as final authority.
2) Risk: Flaky UI test due to async category reload and selection timing.  
   - Where: `tests/e2e/ui/expenses.ui.spec.js`, `tests/e2e/pages/ExpensePage.js`  
   - Mitigation: Assert using Playwright’s auto-wait expectations (e.g., `toHaveValue`, `toContainText`), and avoid arbitrary timeouts.
3) Risk: Error messaging mismatch between validation paths (client-side empty name vs server-side Zod).  
   - Where: `public/js/main.js` (`createCategory`), `src/schemas.js` (`categorySchema`)  
   - Mitigation: Prefer server-side validation for non-empty input (still trim); for empty string, show a message consistent with Zod (“Name is required”) to keep UX/tests stable.
