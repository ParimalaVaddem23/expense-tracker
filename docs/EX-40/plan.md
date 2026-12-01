# EX-40 [EPIC] Define a lightweight Design phase deliverable - Implementation plan
- Status: Draft
- Epic: EX-40 (https://parimalavaddem23.atlassian.net/browse/EX-40). Story: EX-41 (https://parimalavaddem23.atlassian.net/browse/EX-41). Subtasks: EX-42 (https://parimalavaddem23.atlassian.net/browse/EX-42), EX-43 (https://parimalavaddem23.atlassian.net/browse/EX-43), EX-44 (https://parimalavaddem23.atlassian.net/browse/EX-44).
- Base branch: develop
- Implementation branch (Phase 4): feat/EX-40-define-a-lightweight-design

## 1. Scope
Create a lightweight, repo-stored Design Spec template for future enhancements, plus clear guidance on how Design artifacts map to existing test traceability conventions (manual Gherkin `@TC-xxx` and Playwright test titles), and add a concrete manual Gherkin example demonstrating the linkage.

## 2. Assumptions and open questions
1) **Location for the template**: store the Design Spec template under `docs/design/` (default: `docs/design/design-spec-template.md`).
2) **Text-only design**: keep the Design Spec template and example text-only (no images/wireframes committed) (default).
3) **Traceability model**: manual scenarios keep `@TC-xxx` tags; Playwright tests keep titles starting with `TC-xxx:`; optionally add Jira key tags like `@EX-41` in manual feature files (default: continue existing approach per `README.md`).
4) **No new tooling**: no new npm scripts are required for “design-only”; Design completion is a checklist/review artifact (default).
5) **Manual Gherkin example placement**: add the example to an existing `.feature` file rather than creating a new one unless needed (default: add to `tests/manual/expenses.feature` in a small new “Design traceability example” section).

## 3. Steps per Subtask

### EX-42 [TASK] Create Design Spec template (docs)
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `docs/design/design-spec-template.md` (new) | Create a Design Spec template that includes required sections: Goal, Scope, Out of scope, UX changes, API changes, Data impacts, and Test plan. Include a short “Done checklist” that explicitly calls out presence of a Test plan section. | **Story AC:** “Design Spec template exists with required sections”; “Missing required design sections is detectable by review checklist” |
| 2 | `docs/design/design-spec-template.md` (new, example snippet section) | Add a small example snippet referencing existing repo conventions (without changing app behavior): e.g., mention existing API route shape from `src/routes.js` (`GET /api/expenses`), repo function naming from `src/repo.js` (`listExpenses`), and UI `data-testid` patterns from `public/js/main.js` (e.g., `amount-input`, `expense-row`). | Supports **Story AC** by making the template actionable (still covered under “template exists with required sections”) |

### EX-43 [TASK] Update README with Design phase instructions
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `README.md` (section near existing “Traceability”) | Add a “Design phase” subsection describing: where design specs live (points to `docs/design/design-spec-template.md`), what “Design done” means (the checklist), and how to reference Jira keys and `@TC-xxx` scenarios. | **Story AC:** “Design guidance documents traceability to tests” |
| 2 | `README.md` (Traceability example block) | Add a concrete mapping example: requirement → manual scenario tag `@TC-xxx` in `tests/manual/*.feature` → Playwright test title `TC-xxx: ...` in `tests/e2e/*`. Ensure it matches the existing statement in README: “Gherkin scenario IDs match Playwright test titles.” | **Story AC:** “Design guidance documents traceability to tests” |

### EX-44 [TASK] Add manual Gherkin example for design traceability
| Step | File (existing or new) | Change | Acceptance scenario covered |
|---|---|---|---|
| 1 | `tests/manual/expenses.feature` (existing; add a small new tagged scenario) | Add a minimal example scenario (or annotate an existing one) that demonstrates the intended tagging convention, e.g. `@TC-xxx @EX-41` and wording that indicates how it should map to an automated test title. Keep it clearly marked as an example. | **Story AC:** “Design guidance documents traceability to tests” |
| 2 | `tests/manual/filter-and-summary.feature` (optional; only if needed to avoid overloading expenses.feature) | If `expenses.feature` would become confusing, place the example here instead; otherwise do not change this file. | Same AC as above (only if Step 1 is not used) |

Notes:
- All acceptance scenarios are doc-based; no browser-only behavior is required for QA for this Epic.

## 4. Files

Files to modify (existing)
- `README.md` (add “Design phase” guidance near “Traceability” section)
- `tests/manual/expenses.feature` (add/annotate an example scenario demonstrating traceability tags)

Files to create (new)
- `docs/design/design-spec-template.md`

## 5. Branch and commits
- Branch: `feat/EX-40-define-a-lightweight-design`
- Commits (one per Subtask, plus the test commit if needed):
  - `docs(EX-40): add design spec template` (EX-42)
  - `docs(EX-40): document design phase and traceability` (EX-43)
  - `docs(EX-40): add gherkin traceability example` (EX-44)
- One pull request into `develop`.
- `dist/` is never committed.

## 6. Risks
1) Risk: Template location disagreement (contributors can’t find the doc).  
   - Where: `README.md`, `docs/design/design-spec-template.md`  
   - Mitigation: Link the exact path from README and keep it under `docs/` alongside existing SDLC artifacts.

2) Risk: Example tags conflict with existing `@TC-xxx` numbering conventions.  
   - Where: `tests/manual/expenses.feature`  
   - Mitigation: Use a clearly “example-only” `@TC-9xx` tag (or another reserved range) and ensure README states it is illustrative.

3) Risk: Guidance diverges from existing automation naming over time.  
   - Where: `README.md` (Traceability and Design phase sections)  
   - Mitigation: Base examples on current evidence (`tests/e2e/ui/expenses.ui.spec.js` titles like `TC-001: ...`) and keep the guidance short and convention-based.
