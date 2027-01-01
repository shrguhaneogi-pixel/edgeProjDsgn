# Barter Bridge Audit

Branch: `redesign/barter-bridge`  
Source of truth: TypeScript/TSX under `barter-bridge/`, not README or DESIGN_NOTES claims.  
Phase: 1 (read-only). No application source, dependency, or sibling-app files were changed for this audit.

Barter Bridge is a civic preference and municipal budget allocation simulator. It is not a peer-to-peer barter marketplace.

---

## Section 1: Verified Architecture & Feature Inventory

### 1.1 Runtime and build

| Item | Verified value |
|---|---|
| Framework | React 19 + TypeScript + Vite |
| Entry | `src/main.tsx` mounts `App` into `#root` |
| Dev / preview port | `5173` (`vite.config.ts`, `strictPort: true`) |
| Base path | `VITE_BASE_PATH` or `/barter-bridge/` |
| Routing | Single SPA. No React Router. View state is `AppState.viewMode`. |
| State | `useReducer(appReducer, initialAppState)` in `src/App.tsx` |
| Persistence | None. Choices live in reducer memory and clear on reset or reload. |
| Styling | Inline style objects plus a `<style>` block in `index.html`. No CSS modules, no Tailwind. |
| Icons | `lucide-react` |
| Tests | `npm run test:demo` (`test-demo.mjs`), `npm run test:a11y` (`test-a11y.mjs`) |
| Typecheck | `npm run typecheck` (`tsc --noEmit`) |
| Build | `npm run build` (`tsc && vite build`) |

Scripts in `package.json`: `dev`, `build`, `typecheck`, `test:demo`, `test:a11y`, `preview`.

### 1.2 File inventory

Application source inspected:

- `src/App.tsx` — shell, four view modes, survey navigation
- `src/main.tsx` — React root
- `src/state/appReducer.ts` — survey, ranking, weight, modal, reduced-motion actions
- `src/data/demoDistrictData.ts` — projects, 5-pair schedule, category weights, AST node map
- `src/utils/astEvaluator.ts` — district score formula and rank diffs
- `src/utils/astEvaluator.test.ts` — in-app four-check suite
- `src/utils/treeKeyboard.ts` — ARIA tree focus helper
- `src/types/index.ts`, `src/types/stateModel.ts`
- `src/components/Header.tsx`, `EcosystemNav.tsx`, `PairwiseChoiceCard.tsx`, `PersonalSummary.tsx`, `RankingChart.tsx`, `ASTCanvasSVG.tsx`, `ASTNodeInspector.tsx`, `ARIATreeFallback.tsx`, `TestRunnerModal.tsx`
- `index.html`, `vite.config.ts`, `tsconfig.json`, `vercel.json`, `public/_redirects`
- Docs: `README.md`, `DESIGN_NOTES.md`

### 1.3 View modes and user journey

`ViewMode` values: `RESIDENT_SURVEY` | `PERSONAL_SUMMARY` | `ADMIN_AST` | `ACCESSIBLE_TREE`.

1. Resident completes five forced pairwise choices.
2. `surveyComplete()` unlocks `PERSONAL_SUMMARY`. Direct navigation to summary is blocked until every pair has a valid choice.
3. Personal summary ranks projects by selection count.
4. Admin AST workspace shows district rankings, SVG tree, and weight sliders.
5. ARIA tree view is a separate header mode.
6. In-app test runner modal runs `runTests()` from `astEvaluator.test.ts`.

Header buttons switch modes. There is no URL sync for view, step, or weights.

### 1.4 Data flow

```
demoProjects + initialCategoryWeights
        |
        v
evaluateDistrictRankings() -> demoRankings (module load)
        |
        +--> RankingChart (state.rankings)
        +--> demoASTNodes scores baked at module load

userChoices (Record<stepId, projectId>)
        |
        v
PersonalSummary: count selections, sort descending
        |
        X  never written into demo votes, rankings, or AST
```

`RECORD_CHOICE` updates `userChoices` only. `test-demo.mjs` asserts that completing the survey leaves `state.rankings` equal to `initialAppState.rankings`.

`UPDATE_CATEGORY_WEIGHT` recomputes `state.rankings` via `calculateSimulationDiff(demoRankings, newWeights)`. It does not update `state.astNodes`. Inspector and ARIA tree continue to show baked baseline scores.

`RESET_SURVEY` clears choices and returns to the survey. It does not reset category weights. `RESET_SIMULATION_WEIGHTS` restores weights and `demoRankings`.

`TOGGLE_REDUCED_MOTION` exists in the reducer and is never dispatched. Reduced-motion handling is CSS-only in `index.html`.

### 1.5 Seed data

Five projects in `demoDistrictData.ts`:

| ID | Title | Category | Cost (USD) | Seeded votes |
|---|---|---|---|---|
| `proj-safety-1` | River Basin Flood Barrier & Drainage | SAFETY | 2,100,000 | 185 |
| `proj-sust-2` | Community Solar Power Microgrid | SUSTAINABILITY | 1,800,000 | 162 |
| `proj-infra-3` | Main Street Transit & Road Resurfacing | INFRASTRUCTURE | 1,200,000 | 140 |
| `proj-health-4` | Regional Emergency Medical Clinic | HEALTH | 1,500,000 | 175 |
| `proj-edu-5` | Public Library Digital & Tech Hub | EDUCATION | 800,000 | 110 |

Combined listed cost: `2.1 + 1.8 + 1.2 + 1.5 + 0.8 = 7.4` million USD.

Default category weights: SAFETY 0.30, SUSTAINABILITY 0.25, HEALTH 0.20, INFRASTRUCTURE 0.15, EDUCATION 0.10. Sum = 1.00 at baseline. Sliders are independent (`min 0.05`, `max 0.60`, `step 0.05`) and are not renormalized.

Five-pair schedule (each project appears twice; graph is a connected cycle):

1. safety vs sustainability
2. infrastructure vs health
3. education vs safety
4. sustainability vs health
5. infrastructure vs education

Votes are constants on each project. They are not derived from the pairwise schedule. DESIGN_NOTES claims "250 deterministic participant choice records"; the implementation stores five integer vote fields only.

### 1.6 Ranking math (actual implementation)

District score in `astEvaluator.ts`:

```
score = round( (votes / 200 * 0.5 + categoryWeight * 0.5) * 100 ) / 100
```

Verified baseline scores used by `test-demo.mjs`: `[0.61, 0.54, 0.53, 0.43, 0.33]` for safety, health, sustainability, infrastructure, education.

Personal ranking in `PersonalSummary.tsx` is selection frequency. Ties keep the original `demoProjects` order because `Array.sort` is stable. No Borda count, no Bradley-Terry solver, no tie/uncertainty flags.

Root README (`README.md` line 14 of the monorepo README) describes Barter Bridge as "Borda ranking". DESIGN_NOTES section 14 claims "Pairwise Borda / Bradley-Terry Scoring". Neither algorithm is present in source.

### 1.7 AST model

`demoASTNodes` contains seven nodes: root, operator, and five category nodes. Category `childrenIds` point at `proj-safety-1`, `proj-sust-2`, `proj-health-4`, `proj-infra-3`, `proj-edu-5`. Those IDs are not keys in `demoASTNodes`.

`ASTCanvasSVG.tsx` hardcodes layouts for the seven real nodes plus the five missing leaf IDs. Missing nodes render with the raw ID as the label (`nodeData ? nodeData.label : nodeId`).

`flattenVisibleTreeIds()` skips missing children (`if (!node) return`). `test-a11y.mjs` therefore asserts a seven-id visible order that excludes project leaves.

AST node types in types include `PROJECT_LEAF`, but no project leaf records exist.

Root district score is a weighted sum of category baseline scores, displayed as `0.52`.

### 1.8 Feature inventory

| Feature | Implemented? | Notes |
|---|---|---|
| Pairwise survey | Yes | Five pairs, next disabled until a choice exists |
| Personal summary | Yes | Selection counts, session-only copy |
| District rankings | Yes | Seeded votes + category weights |
| Weight simulation | Yes | Updates ranking chart only |
| SVG AST | Partial | Click select; leaves unlabeled; no keyboard |
| Node inspector | Partial | Shows baked baseline score; sliders always visible |
| ARIA tree | Partial | Keyboard works for seven nodes; empty groups for missing leaves |
| Test runner modal | Yes | Four ranking checks |
| Budget allocation / cutoff | No | Header shows cap only |
| Persistence | No | In-memory only |
| Theme / hub dock clearance | No | Always light neo-brutalist layout |
| Survey KeyA/KeyB shortcuts | Claimed, not implemented | No `keydown` handler in App or PairwiseChoiceCard |

### 1.9 Hub shell integration

Barter Bridge is a separate Vite SPA. Unified hosting serves it at `/barter-bridge/`.

- `EcosystemNav` is copied into `barter-bridge/src/components/EcosystemNav.tsx` and rendered above the app header. It is a top suite bar, not the hub dock.
- The collapsible floating utility dock (`.nav-dock`, about 48px plus edge inset, `position: fixed`, vertically centered) lives only in the hub `index.html`. It is not mounted inside Barter Bridge.
- Hub theme uses `localStorage["edge-theme"]` and `document.documentElement.dataset.theme` (`light` / `dark`). Barter Bridge never reads either. Grep of `barter-bridge/` finds no `data-theme`, `edge-theme`, or `localStorage`.
- Barter Bridge `index.html` hardcodes light body colors (`#F9F8F6`, `#18181B`).
- Viewport clearance still matters: later phases must keep right/left edge padding so a future or adjacent dock, and current header wrapping, do not cover CTAs. Bottom padding should also account for mobile browser chrome and the in-app footer.
- `EcosystemNav` `z-index: 9999` matches the test modal `z-index: 9999`.

Hub files must not be edited in later phases. Theme sync, if added, must be implemented inside `barter-bridge/` by reading `data-theme` / `edge-theme` and providing a standalone fallback when the module is opened directly.

### 1.10 Budget figures: every hardcoded duplicate

Exact listed costs (source of truth today: `demoDistrictData.ts`):

- 2,100,000 + 1,500,000 + 1,800,000 + 1,200,000 + 800,000 = 7,400,000
- District cap shown in UI: 5,000,000
- Implied shortfall: 2,400,000

Hardcoded or restated budget/cost figures:

| Location | Text / value |
|---|---|
| `src/components/Header.tsx` | `DISTRICT BUDGET: $5,000,000 USD` |
| `README.md` | `5 Municipal Projects ($5.0M Total Budget)` while listing the five costs that sum to $7.4M |
| `DESIGN_NOTES.md` | `$5,000,000 Total Allocation` |
| Project cards / summary | Costs derived from `costUsd / 1_000_000` |
| `astEvaluator.ts` | Vote denominator `200` (not a budget figure, but a magic constant) |

No module computes combined proposal cost, remaining balance, funded/unfunded status, or shortfall. The README "$5.0M Total Budget" label is false relative to the listed costs.

Intended model for later phases: keep the $5.0M cap and the $7.4M proposal total. The $2.4M deficit is the scarcity constraint, not a data error to "fix" by changing costs or raising the cap.

---

## Section 2: Prioritized Defects

### P0 — Logic / data integrity

1. **Budget scarcity is displayed but not modeled.** Header shows a $5.0M cap. Combined proposals are $7.4M. Ranking chart has no costs, no funded/unfunded line, and no shortfall. README calls $5.0M the "Total Budget" of the five projects.
2. **Personal ranking is selection frequency presented as a priority matrix.** Each project appears in exactly two pairs, so scores are only 0, 1, or 2. Ties are silent. DESIGN_NOTES and the monorepo README claim Borda / Bradley-Terry; source does not implement either.
3. **AST graph integrity failure.** Category `childrenIds` reference five project IDs that are absent from `demoASTNodes`. SVG leaves show IDs. ARIA tree renders empty `role="group"` lists. `test-a11y.mjs` currently encodes the truncated seven-node walk as expected behavior.
4. **Simulation does not update the AST.** Weight changes rewrite ranking scores and diffs, while inspector and tree keep baseline scores. UI copy says "BASELINE SCORE" even after simulation.
5. **Misleading score presentation.** Ranking chart renders `simulatedScore * 100` as a percent. The score is a 0-1 blend of `votes/200` and category weight, not a vote share.
6. **Documentation vs implementation drift.** README claims KeyA/KeyB survey shortcuts; no handler exists. DESIGN_NOTES claims 250 seeded ballots, dedicated routes (`/resident`, `/admin`, `/accessible`), loading/error/offline states, and 3-column desktop admin layout. Current admin layout is `auto-fit` with `minmax(min(100%, 280px), 1fr)`.
7. **Unverified impact claims in seed copy.** Examples: "Protects 12,000 homes", "reducing carbon emissions by 40%". These are demo strings, not measured outcomes, and the UI does not label them as illustrative.

Personal choices do not mutate seeded votes. That separation is real and is stated on the personal summary. District UI still labels rankings as "DISTRICT PRIORITY RANKINGS" and "BASELINE VS SIMULATION" without a persistent seeded-demo badge.

### P1 — Accessibility, responsive, architecture

Accessibility (verified in source; live survey/AST/ARIA views inspected on the production build of this commit):

- `PairwiseChoiceCard.tsx`: option cards are clickable `<div>`s with nested `<button>`s that fire the same `onSelectOption`. Duplicate handlers. Cards are not keyboard-focusable as a single control.
- Survey has no arrow-key or A/B selection. Tab can reach the inner buttons.
- `ASTCanvasSVG.tsx`: nodes are `<g onClick>` with no `tabIndex`, `role`, `aria-label`, or key handlers. SVG has no accessible name.
- `ARIATreeFallback.tsx`: `role="tree"` / `treeitem` and arrow keys exist, but clickable `<li>` elements are used instead of buttons; missing leaves create empty groups; heading claims "WCAG 2.1 AA" while README says screen-reader use is NOT VERIFIED.
- `TestRunnerModal.tsx`: close button has no `aria-label`; no `role="dialog"`, no focus trap, no Escape handler, no backdrop dismiss. Overlay click does nothing.
- Icon-only close control and several Lucide icons lack `aria-hidden`.
- No skip link.
- Focus style in `index.html` is `:focus-visible { outline: 3px solid #18181B; }`. DESIGN_NOTES claimed a lime ring; implementation is charcoal.
- `prefers-reduced-motion: reduce` disables CSS animations. Selected cards still apply inline `transform: translate3d(0, -12px, 0) scale(1.08)`, which the reduce block tries to override with `transform: none !important`. Reducer `reducedMotion` is unused.
- Weight sliders are labeled (`htmlFor` / `id`) after the a11y pass. Native range inputs remain the control.
- Header mode buttons have no `aria-current` / pressed state beyond background color.
- Contrast of muted `#71717A` on `#FFFFFF` / `#F9F8F6` is likely below 4.5:1 for small mono labels. Not instrument-measured in this audit.

Responsive (source + live checks of the deployed app matching this commit):

| Viewport | Observed / source risk |
|---|---|
| 1440x900 | Survey and AST usable. AST canvas sits in a narrow auto-fit column; 800x480 viewBox scales down; leaf labels already truncate at 20 characters and missing nodes show raw IDs. |
| 1280x720 | Same 3-pane auto-fit. Header wraps. Vertical space is tight once suite nav + header + 480px canvas stack. |
| 768x1024 | Header wraps into multiple rows. AST `overflowX: auto` with a 100% width SVG; labels become very small. DESIGN_NOTES tablet/mobile tabs are not implemented. |
| 390x844 | Live ARIA tree: `scrollWidth` 390, no horizontal overflow. Header consumes a large fraction of the viewport. Nested tree indent (`level * 24`) plus borders is cramped. |
| 320x740 | Live survey: `scrollWidth` 320, no horizontal overflow. Option cards stack. NEXT/RESET wrap. Primary actions sit low; footer follows. Touch targets on header chips are smaller than 44px. |

Additional layout risks:

- Admin workspace has no dedicated mobile fallback; three panels stack.
- Ranking rows are horizontal flex with score + diff; long titles wrap (`flex: 1` without `min-width: 0` on every child).
- No `env(safe-area-inset-*)` padding.
- `overflow-x: clip` on `html, body, #root` can hide overflow instead of revealing layout bugs.
- EcosystemNav wraps suite links; on 320px the suite bar occupies two rows before the product header.

Architecture:

- Product constants live in `demoDistrictData.ts`, formula constants in `astEvaluator.ts`, budget string in `Header.tsx`.
- Ranking, survey rules, and AST evaluation are partly in utils, partly in `PersonalSummary.tsx`.
- No provenance tags (`personal` / `seeded-district` / `simulated`).
- `isLoading`, `hasError`, `errorMessage` exist in state and are unused.
- `App.tsx` still uses a 12-column comment with a 4/5/3 layout that the current CSS grid does not implement.
- Tests do not cover budget math, personal ranking, AST graph integrity, or reset of weights after survey reset.

### P2 — Visual / UX

- Neo-brutalist 2px black borders and lime `#B2FF05` throughout. Functional, but generic and disconnected from the hub Paper/Obsidian system.
- All styling is inline, so later token work must unwind scattered hex values.
- No project briefing, search, or category filter.
- No methodology surface explaining the score formula, seeded votes, or scarcity.
- Survey does not show cost difference or category contrast beyond the two cards.
- Cannot switch 5-pair vs 10-pair schedules.
- Personal summary has no budget cutoff.
- Selected survey card scales to 1.08 and can collide with neighbors.
- Footer is a thin version string, not product context.
- Four header modes plus suite nav create a dense chrome stack before the task.

---

## Section 3: Exact Refactor Plan for Phases 2-4

Keep the product purpose, route `/barter-bridge/`, project costs, and the $5.0M cap. Edit only `barter-bridge/`.

### Phase 2 — Engine, math, accessibility baseline

Do not visually redesign. Extract pure modules and tests first.

1. **`src/data/projects.ts`**  
   Move projects, costs, categories, seeded votes, `$5_000_000` cap, `$7_400_000` proposal total, `$2_400_000` shortfall, default weights, 5-pair cycle, and 10-pair round-robin here. Tag sources with `'personal' | 'seeded-district' | 'simulated'`. Keep `demoDistrictData.ts` as a thin re-export until UI imports are updated, or replace imports in the same phase.

2. **`src/engine/budget.ts`**  
   Input: ranked projects with costs, cap `5_000_000`.  
   Output: `funded | unfunded`, cumulative spend, remaining balance, shortfall `2_400_000` against the full proposal set, and a reason string when a project is skipped or does not fit.  
   Algorithm: priority-order greedy cutoff — walk rank order and fund a project only if its cost fits in the remaining cap. Do not change costs or the cap.

3. **`src/engine/ranking.ts`**  
   Regularized Bradley-Terry: `P(i beats j) = sigmoid(s_i - s_j)`, minimize NLL + `lambda * sum(s_i^2)` with `lambda = 0.25`, mean-center scores at 0. Finite scores for undefeated/winless projects. Ties and incomplete ballots set explicit flags. Default schedule remains the connected 5-pair cycle; optional 10-pair mode uses every unique pair.

4. **Simulation blend**  
   Add `includePersonalInSimulation: boolean`, default `false`. Seeded district votes stay unchanged. When true, blend the resident's normalized ranking into the simulated pool only. Label the result `simulated`.

5. **`src/engine/simulation.ts` and `src/engine/ast.ts`**  
   Move district scoring, weight application, rank deltas, and AST evaluation out of React. Rebuild AST nodes so every `childrenId` resolves, including five `PROJECT_LEAF` nodes. Add a budget-cutoff node. Recompute AST scores when weights or blend state change.

6. **Accessibility baseline**  
   Replace option `<div onClick>` cards with `<button type="button">` and remove nested duplicate handlers. Add SVG node `tabIndex`, `role`, `aria-label`, and arrow-key navigation. Give the test modal dialog semantics, Escape, and an accessible close name. Wire survey keyboard selection if it can be done without layout redesign.

7. **Tests**  
   Keep `test-demo.mjs` / `test-a11y.mjs` and add deterministic coverage for: $5.0M cutoff and $2.4M shortfall; undefeated/winless Bradley-Terry (no NaN/Infinity); ties; incomplete ballots; weight rank deltas; AST evaluation; **every AST `childrenId` resolves**; reset behavior.

Phase 2 exit: `git diff --stat` only under `barter-bridge/`; `npx tsc --noEmit`; unit tests; `npm run build`; append Phase 2 Summary to this file.

### Phase 3 — Tokens and primitives

1. Add `src/styles/tokens.css` and `src/design/tokens.ts` with `--bb-*` light (ivory) and dark (ink) tokens exactly as specified for Civic Intelligence Atelier. Scope all tokens so sibling apps are unaffected.
2. Add Tailwind CSS v4 inside `barter-bridge/` only, wired to those tokens.
3. On mount, read `document.documentElement.dataset.theme` and `localStorage["edge-theme"]`. If neither is set, follow `prefers-color-scheme`. Provide a small in-app theme fallback when Barter Bridge is opened standalone. Do not edit root `index.html`.
4. Reserve edge/bottom clearance for the hub dock geometry (fixed ~48px control plus safe-area inset) even though the dock is hub-only today.
5. Build primitives in `src/components/ui/`: Button, SegmentedControl, SurfacePanel, DataBadge (`Personal`, `Seeded Demo`, `Simulated`, `Funded`, `Over Cap`), Slider, Drawer/Modal, Tooltip.
6. Begin replacing inline styles. Do not write `DESIGN_DIRECTION.md` or `DESIGN_SYSTEM.md`.
7. No marketplace patterns. No Three.js / GSAP.

Phase 3 exit: scoped diff, `tsc`, tests, build; append Phase 3 inventory here.

### Phase 4 — 3-view studio

Rebuild UI on Phase 2 engines and Phase 3 primitives.

1. Compact header: bridge mark, "Barter Bridge", Civic Budget Prioritization Studio subtitle, `$5.0M Cap / $7.4M Requested` with `$2.4M Shortfall`, modes **1. Decide** and **2. Simulate & Inspect**, Methodology trigger, Reset. Keep `EcosystemNav`. Keep bottom safe-area padding.
2. Decide: filterable project briefing; pairwise stage with semantic buttons; reactive SVG decision bridge; 5-pair / 10-pair switch; back/edit; personal Bradley-Terry results with tie flags and personal $5.0M cutoff; CTA into simulation.
3. Simulate & Inspect: seeded vs simulated provenance; opt-in blend switch; ranking bars with $5.0M cutoff line, rank deltas, remainder; accessible sliders; SVG AST with pan/zoom, node types including budget cutoff, keyboard nav, 320px list fallback, plain-language inspector.
4. Methodology drawer: scarcity model, Bradley-Terry formula, seeded-data boundary, weight math, limitations, and the existing test runner in a tab.
5. Motion: `motion/react` with `LazyMotion`, `domAnimation`, `m`, and `MotionConfig reducedMotion="user"`. Animate SVG `pathLength` / `pathOffset` on the bridge. No WebGL, no fake controls, no invented statistics.

Phase 4 exit: scoped diff, `tsc`, tests, build, gzip main bundle size.

### What must be fixed before visual overhaul

Phase 4 must not start until Phase 2 has:

- One typed source for costs, cap, votes, and schedules
- A working $5.0M cutoff against $7.4M proposals
- Bradley-Terry personal ranking with tie/incomplete handling
- Seeded vs personal vs simulated provenance
- AST children that resolve, with a graph-integrity test
- Semantic survey controls and a keyboard-reachable AST
- Tests for cutoff, ranking edge cases, weights, AST, and reset

Otherwise the redesign would restyle incorrect budget, ranking, and tree data.

---

## Phase 2 Summary

Phase 2 kept the $5.0M cap, $7.4M proposal total, and $2.4M shortfall. Project costs, seeded votes, weights, and comparison schedules now live in `src/data/projects.ts` with provenance tags. Pure engines live in `src/engine/budget.ts`, `src/engine/ranking.ts`, `src/engine/simulation.ts`, and `src/engine/ast.ts`. Personal ranking uses regularized Bradley-Terry (`lambda = 0.25`, mean-centered scores). District simulation keeps seeded votes unless `includePersonalInSimulation` is true. AST `childrenIds` resolve to project leaves and a budget-cutoff node. Survey option cards are native buttons. SVG nodes are keyboard-focusable.

Exit checks (run from `barter-bridge/` unless noted):

```
git diff --stat
 barter-bridge/index.html                           |   1 +
 barter-bridge/package.json                         |   2 +
 barter-bridge/src/App.tsx                          |  67 ++++---
 barter-bridge/src/components/ARIATreeFallback.tsx  |   4 +-
 barter-bridge/src/components/ASTCanvasSVG.tsx      |  88 +++++++---
 barter-bridge/src/components/ASTNodeInspector.tsx  |  23 ++-
 barter-bridge/src/components/Header.tsx            |  29 ++-
 .../src/components/PairwiseChoiceCard.tsx          |  89 ++++------
 barter-bridge/src/components/PersonalSummary.tsx   |  61 ++++---
 barter-bridge/src/components/RankingChart.tsx      |  12 +-
 barter-bridge/src/components/TestRunnerModal.tsx   |  53 +++++-
 barter-bridge/src/data/demoDistrictData.ts         | 194 +++------------------
 barter-bridge/src/state/appReducer.ts              | 116 ++++++++----
 barter-bridge/src/types/index.ts                   |   5 +-
 barter-bridge/src/types/stateModel.ts              |  17 +-
 barter-bridge/src/utils/astEvaluator.ts            |  52 +-----
 barter-bridge/test-a11y.mjs                        |  14 +-
 barter-bridge/test-demo.mjs                        |   2 +-
 18 files changed, 432 insertions(+), 397 deletions(-)
```

Untracked at the same check: `src/data/projects.ts`, `src/engine/`, `test-engine.mjs`. `git status --short` showed no edits outside `barter-bridge/`.

```
npx tsc --noEmit
(exit 0)
```

```
npm test
# test:demo 3 pass, test:a11y 2 pass, test:engine 10 pass
```

```
npm run build
dist/index.html                  3.69 kB │ gzip:  1.15 kB
dist/assets/index-C6UA2AGx.js  281.55 kB │ gzip: 84.97 kB
✓ built in 4.72s
```

---

## Phase 3 Token & Primitive Inventory

Tokens live in `src/styles/tokens.css` and `src/design/tokens.ts` as `--bb-*` light ivory and dark ink values. Tailwind CSS v4 is wired through `@tailwindcss/vite` and `src/styles/app.css`. Theme resolves from `html[data-theme]`, `localStorage["edge-theme"]`, then `prefers-color-scheme`, with a standalone Light/Dark toggle. The app shell reserves right and bottom clearance for the hub dock.

Primitives in `src/components/ui/`: `Button`, `SegmentedControl`, `SurfacePanel`, `DataBadge`, `Slider`, `Drawer`, `Modal`, `Tooltip`. Header, inspector sliders, survey actions, and the test runner now consume those primitives.

```
git diff --stat
 barter-bridge/index.html                          |   4 +-
 barter-bridge/package-lock.json                   | 728 +++++++++++++++++++---
 barter-bridge/package.json                        |   4 +-
 barter-bridge/src/App.tsx                         | 107 ++--
 barter-bridge/src/components/ASTNodeInspector.tsx |  70 +--
 barter-bridge/src/components/Header.tsx           | 179 ++----
 barter-bridge/src/components/TestRunnerModal.tsx  | 161 +----
 barter-bridge/src/main.tsx                        |   4 +
 barter-bridge/vite.config.ts                      |   3 +-
 9 files changed, 801 insertions(+), 459 deletions(-)
```

Untracked: `src/components/ui/`, `src/design/`, `src/styles/`. No edits outside `barter-bridge/`.

```
npx tsc --noEmit
(exit 0)
```

```
npm test
# test:demo 3 pass, test:a11y 2 pass, test:engine 10 pass
```

```
npm run build
dist/index.html                   3.77 kB │ gzip:  1.18 kB
dist/assets/index-DTdpsytr.css   13.27 kB │ gzip:  3.67 kB
dist/assets/index-BdmFbRnM.js   280.85 kB │ gzip: 85.82 kB
✓ built in 6.26s
```

---

## Phase 5 Verified Release Report

Verified on branch `redesign/barter-bridge` after the final Phase 5 edits. Commands ran from `barter-bridge/` unless noted. No Three.js, React Three Fiber, or GSAP packages are present in `package.json`. `git status --short` from the repo root showed changes only under `barter-bridge/`.

Phase 5 fixes applied before this run:
- Complete 5-pair ballots no longer flagged incomplete.
- Ranking chart groups funded projects above the `$5.0M` cutoff line when greedy skip funds a later cheaper project.
- AST canvas uses short leaf labels that fit inside nodes.
- Theme init guards a missing `document.documentElement`.
- 320px layout: studio padding, wrapping theme tooltip, and a mobile AST tree that stays inside the viewport.

### Scope

```
git status --short
 M barter-bridge/BARTER_BRIDGE_AUDIT.md
 M barter-bridge/src/App.tsx
 M barter-bridge/src/components/ARIATreeFallback.tsx
 M barter-bridge/src/components/ASTCanvasSVG.tsx
 M barter-bridge/src/components/PersonalSummary.tsx
 M barter-bridge/src/components/RankingChart.tsx
 M barter-bridge/src/design/theme.ts
 M barter-bridge/src/engine/ast.ts
 M barter-bridge/src/engine/ranking.ts
 M barter-bridge/src/main.tsx
 M barter-bridge/src/styles/studio.css
 M barter-bridge/src/styles/tokens.css
 M barter-bridge/test-engine.mjs
?? barter-bridge/qa_viewports.py
```

```
git diff --stat
 barter-bridge/BARTER_BRIDGE_AUDIT.md              | 113 ++++++++++++++++++++++
 barter-bridge/src/App.tsx                         |  50 +++++-----
 barter-bridge/src/components/ARIATreeFallback.tsx |  46 +++------
 barter-bridge/src/components/ASTCanvasSVG.tsx     |  32 +++---
 barter-bridge/src/components/PersonalSummary.tsx  |   6 +-
 barter-bridge/src/components/RankingChart.tsx     |  46 +++++----
 barter-bridge/src/design/theme.ts                 |   3 +-
 barter-bridge/src/engine/ast.ts                   |   2 +-
 barter-bridge/src/engine/ranking.ts               |   4 +-
 barter-bridge/src/main.tsx                        |   2 +-
 barter-bridge/src/styles/studio.css               | 106 +++++++++++++++++++-
 barter-bridge/src/styles/tokens.css               |   8 +-
 barter-bridge/test-engine.mjs                     |   8 ++
 13 files changed, 315 insertions(+), 111 deletions(-)
```

`package.json` dependencies: `@tailwindcss/vite`, `lucide-react`, `motion`, `react`, `react-dom`, `tailwindcss`.

### Static and functional checks

```
npx tsc --noEmit
(exit 0)
```

```
npm test
# test:demo 3 pass, test:a11y 2 pass, test:engine 10 pass
```

Engine coverage includes $5.0M cutoff / $2.4M shortfall, undefeated and winless Bradley-Terry (finite scores), ties and incomplete ballots, category-weight rank deltas, AST childrenId integrity, AST evaluation, personal-blend default off, and reset.

```
npm run build
dist/index.html                   3.77 kB │ gzip:   1.18 kB
dist/assets/index-DYxF-KUX.css   16.47 kB │ gzip:   4.37 kB
dist/assets/index-DvJ3-p6R.js   371.90 kB │ gzip: 122.57 kB
✓ built in 11.92s
```

Main JS gzip size: **122.57 kB**.

### 5-viewport browser check

Server: `vite preview` at `http://localhost:5173/barter-bridge/`. Script: `python qa_viewports.py` and `python qa_viewports.py --reduced`. Each case completed a 5-pair keyboard ballot, checked personal scores for NaN/Infinity, switched to Simulate & Inspect, toggled blend, moved a weight slider, focused AST nodes, opened Methodology and closed it with Escape, checked horizontal overflow, console/page errors, and visible-button clipping.

| Viewport | Theme | Overflow | Console errors | Keyboard 5-pair | Simulate / blend / slider / AST / Escape | Clearance | Result |
|---|---|---|---|---|---|---|---|
| 1440x900 | light | pass | none | pass | pass | pass | pass |
| 1440x900 | dark | pass | none | pass | pass | pass | pass |
| 1280x720 | light | pass | none | pass | pass | pass | pass |
| 1280x720 | dark | pass | none | pass | pass | pass | pass |
| 768x1024 | light | pass | none | pass | pass | pass | pass |
| 768x1024 | dark | pass | none | pass | pass | pass | pass |
| 390x844 | light | pass | none | pass | pass | pass | pass |
| 390x844 | dark | pass | none | pass | pass | pass | pass |
| 320x740 | light | pass | none | pass | pass | pass | pass |
| 320x740 | dark | pass | none | pass | pass | pass | pass |

Reduced motion (`reducedMotion: 'reduce'`), same viewports and themes:

| Viewport | Theme | Result |
|---|---|---|
| 1440x900 | light / dark | pass / pass |
| 1280x720 | light / dark | pass / pass |
| 768x1024 | light / dark | pass / pass |
| 390x844 | light / dark | pass / pass |
| 320x740 | light / dark | pass / pass |

All 20 cases passed. Console arrays were empty.

### Remaining known limitations

- Personal choices live in reducer memory for the current browser session. Reload or Reset clears them.
- District votes and project metadata are a seeded demo dataset, not a live municipal feed.
- The $5.0M cutoff is greedy in rank order: a later cheaper project can be funded after an earlier project is skipped for insufficient remaining cap.
- Completing the active comparison schedule is treated as a complete ballot for that schedule; the unused 10-pair round-robin is optional.
