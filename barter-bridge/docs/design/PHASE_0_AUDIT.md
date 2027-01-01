# Phase 0 Audit — Barter Bridge Civic Intelligence Atelier

Date: 2027-01-01  
Branch: `feat/barter-bridge-visual-overhaul` (created from `redesign/barter-bridge` at `6b406c9`)  
Scope: fresh verification of the current working tree, live app, and local preview.  
This document does **not** replace [`BARTER_BRIDGE_AUDIT.md`](../../BARTER_BRIDGE_AUDIT.md). That historical audit was left unchanged (`git hash-object` matched `HEAD`).

Historical planning notes were used only as pointers. Every finding below was re-checked against current source, tests, or a live/local browser session.

---

## 1. Setup verification

| Item | Evidence |
|---|---|
| Working tree at start | Clean on `redesign/barter-bridge` tracking `origin/redesign/barter-bridge` |
| Overhaul branch | `feat/barter-bridge-visual-overhaul` created locally; no discard of existing work |
| Skills | `.cursor/skills/barter-bridge-art-direction`, `barter-bridge-civic-integrity`, `barter-bridge-frontend-craft`, `barter-bridge-visual-qa` |
| Specialist agents | `.cursor/agents/creative-director.md`, `frontend-architect.md`, `civic-logic-reviewer.md`, `visual-qa-engineer.md` |
| Rule | `.cursor/rules/barter-bridge-atelier.mdc` |
| Cursor Task types | Custom agent files exist on disk. The Task tool catalog did **not** list them as native subagent types. Independent reviews were dispatched as `generalPurpose` agents instructed to follow those files. |

No application source was changed in Setup or Phase 0.

---

## 2. Tests and production build

Commands run from `barter-bridge/` on 2027-01-01:

```
npm test
npm run typecheck
npm run build
```

Results:

- `test:demo`: 3/3 passed
- `test:a11y`: 2/2 passed
- `test:engine`: 10/10 passed
- `tsc --noEmit`: passed
- `vite build`: passed (`2080` modules, JS `372.26 kB`)

Existing tests do **not** cover the personal category breakdown, AST inspector copy, favicon, form `id`/`name`, or ranking-chart contrast/responsive layout.

---

## 3. Architecture (current source)

- React 19, Vite 6.4.6, TypeScript, Tailwind 4, Motion 15.1.0, lucide-react
- SPA, no React Router. Base path `/barter-bridge/`. Preview served at `http://localhost:5173/barter-bridge/`
- State: `useReducer` in `src/App.tsx`. Personal choices live in reducer memory. `localStorage` contained only `edge-theme` after a completed live survey.
- Engines remain in `src/engine/{ranking,budget,simulation,ast}.ts`. Data remains in `src/data/projects.ts`.
- Current IA: **1. Decide** and **2. Simulate & Inspect**, plus Methodology drawer. There is no landing.
- `PERSONAL_SUMMARY` exists in the reducer, but `App` renders the personal panel inside Decide once the survey is complete.
- `ACCESSIBLE_TREE` is a leftover view mode. Simulate already mounts `ARIATreeFallback`, hidden from 768px up.

`DESIGN_NOTES.md` status “Implemented (Civic Intelligence Atelier Overhaul)” is not supported by the live composition.

---

## 4. Live and local inspection

Live: `https://edgeprojdsgn.vercel.app/barter-bridge/`  
Local: `http://localhost:5173/barter-bridge/` after `npm run preview`

Both open on Decide. Local and live first views matched: five briefing cards, pairwise stage, locked personal panel.

### Console and network

- Live and local: `/favicon.ico` 404. `index.html` declares no icon.
- Live and local Decide: DevTools issue “A form field element should have an id or name attribute (count: 2)”. Search input and category select have neither `id` nor `name`. Wrapping labels still provide accessible names.
- Lighthouse snapshot on local Decide: Accessibility 96, Best Practices 100, SEO 75. Failures: PERSONAL badge contrast `1.05` (`#c8ff2e` on `#f4f2ec` in dark theme), ecosystem “Hide” accessible-name mismatch, missing meta description.
- Lighthouse snapshot on local Simulate: Accessibility 98. Failures: heading order `h1` → `h3`, same ecosystem name mismatch, missing meta description.

### Resident journey (live)

Completed the 5-pair quick pass by always choosing Option A:

1. Flood Barrier
2. Road Resurfacing
3. Library Tech Hub
4. Solar Microgrid
5. Road Resurfacing

Observed personal summary:

- Ranking used Bradley-Terry scores (`0.931`, `0.226`, `0.000`, `-0.226`, `-0.931`)
- Personal cutoff funded Road, Library, and Flood Barrier
- **Category count displayed:** `INFRASTRUCTURE 1 · EDUCATION 1 · SAFETY 1 · SUSTAINABILITY 1 · HEALTH 1`
- Actual selections: SAFETY 1, INFRASTRUCTURE 2, EDUCATION 1, SUSTAINABILITY 1, HEALTH 0

That confirms the catalog-count bug in the live app.

After the survey, Simulate kept provenance `seeded-district` with blend off. Blend checkbox became enabled. Baseline figures remained spend `$4.80M`, remaining `$0.20M`, shortfall `$2.4M`.

Reload/reset behaviour was not re-clicked after this pass; source and methodology copy still state that reload clears choices. `localStorage` after the survey contained only `edge-theme`.

Other journey surfaces inspected:

- Project detail drawer: Flood Barrier, `SAFETY · $2.1M · 185 seeded votes`
- Search `library` filtered the briefing to Public Library Digital & Tech Hub
- Methodology drawer: cap `$5.0M`, proposals `$7.4M`, shortfall `$2.4M`, Bradley-Terry lambda `0.25`
- Light and dark themes both render. Live toggle switched to light.

---

## 5. Confirmed civic defects

### 5.1 Personal category breakdown

`PersonalSummary.tsx` counts every ranked catalog project once. Live UI printed five `1`s after a ballot that never selected HEALTH and selected INFRASTRUCTURE twice.

### 5.2 AST root explanation

Inspector copy: “This is the district decision root. It combines category scores and the budget cutoff.”  
Live/local root output: `0.52`.  
`evaluateAst` sets root score to `sum(simulatedScore * categoryWeight)`. Budget cutoff is a sibling. Its local inspector output was `0.96` (`4800000 / 5000000`) and did not enter `0.52`.

### 5.3 Additional civic presentation issues

These are not Phase 1 engine replacements, but they mislead:

- Methodology says projects are funded “only while the remaining cap can pay the next cost.” The engine skips Solar and still funds Road Resurfacing.
- Unfunded Solar (`$1.8M`) and Library (`$0.8M`) are badged **Over Cap** even though both costs are under the `$5.0M` cap. They fail remaining budget.
- Ranking chart groups funded rows above the cutoff line and unfunded rows below, so rank 4 appears above rank 3.
- Chart prints `Shortfall $2.4M` without “versus all proposals.”
- Personal summary applies a personal ranking cutoff, then says “District cutoff uses the $5.0M cap.”
- Briefing impact claims such as “12,000 homes” are not labeled as demo claims at figure level.
- Simulate provenance banner says “Simulated Policy Outcome uses current weights” while ranking provenance can still read `seeded-district` at baseline.

Protected invariants that still hold: regularized Bradley-Terry (`lambda = 0.25`), seeded votes, project costs, `$5.0M` cap, greedy skip-and-continue, opt-in blend default off, session-only choices.

Baseline engine allocation, confirmed by tests and live ranking:

| Rank | Project | Result |
|---|---|---|
| 1 | Flood Barrier | Funded |
| 2 | Medical Clinic | Funded |
| 3 | Solar Microgrid | Unfunded, remaining `$1.40M` |
| 4 | Road Resurfacing | Funded after skip |
| 5 | Library Tech Hub | Unfunded |

Spend `$4.80M`, remaining `$0.20M`, proposal total `$7.40M`, shortfall `$2.40M`.

---

## 6. Visual baseline

The current product is a working civic studio with atelier materials (ivory/ink tokens, Instrument Serif / Inter / JetBrains Mono, scarcity readout, provenance badges) and a dashboard composition.

Observed:

- No landing; first view is Decide
- Equal briefing card strip
- Pairwise stage is functional, with a small Decision Bridge
- Simulate is two equal panels plus a small 13-node flowchart
- Dark theme reads as charcoal + electric lime
- Light theme is closer to ivory/ink, still the same layout
- No project imagery
- AST Budget Cutoff node in dark theme: fill `rgb(200, 255, 46)`, text `rgb(244, 242, 236)`
- PERSONAL badges in dark theme: `#c8ff2e` on `#f4f2ec`, Lighthouse contrast `1.05`
- Ranking bars are `aria-hidden`; numeric scores are not shown on the district chart; rank delta is a bare `0`

Independent Creative Director and Visual QA baseline scores were both **51/100**. That is below the 90 gate. This is a baseline record, not a redesign approval.

### Viewport evidence

| Capture | Path | Notes |
|---|---|---|
| Live Decide | `screenshots/phase0-live-decide.png` | Dark first view, no landing |
| Live Simulate | `screenshots/phase0-live-simulate-1440.png` | Root copy mismatch visible |
| Live personal summary, light | `screenshots/phase0-live-personal-summary.png` | Category count all `1`s |
| Live after survey Simulate | `screenshots/phase0-live-after-survey-simulate.png` | Blend enabled, provenance still seeded |
| Local Decide | `screenshots/phase0-local-decide.png` | Matches live IA |
| Local 1440 / 1280 / 1024 | `screenshots/phase0-local-1440-decide.png`, `phase0-local-1280.png`, `phase0-local-1024.png` | Header wrap; 1024 briefing becomes 4+1 cards |
| Local Decide 390 / 320 | `screenshots/phase0-local-decide-390.png`, `phase0-local-decide-320.png` | Header height 351px at 390, 423px at 320 |
| Local Simulate 768 | `screenshots/phase0-local-768-simulate.png` | Rank titles wrap mid-word |
| Ranking title widths | CDP on local Simulate | 390: ~53–58px; 320: 12–15px, titles 667–787px tall |

No horizontal page overflow was measured at 390 or 320. The ranking chart is still unreadable because `.bb-rank-row` keeps `36px / 1fr / 88px / 56px` at every width.

Accessible AST tree is `display: none` from 768px up.

---

## 7. Specialist read-only reviews

Dispatched as independent `generalPurpose` reviews following the project agent files. They did not edit files.

- Civic Logic Reviewer (`3a969e09-c3f5-416c-8e5c-ed3d0890c2d9`): engines pass; category-count and AST copy defects confirmed; extra label issues listed in §5.3
- Frontend Architect (`cc8f9cbd-226f-4dd3-a379-014973da65fe`): keep SPA; favicon, form ids, LazyMotion `domAnimation` vs `RankingChart` `layout`
- Creative Director (`e51763f2-c8d0-45db-a34e-399e20dd5f4f`): baseline 51/100; preserve tokens, type, scarcity, provenance; reject black-and-lime dashboard carry-forward
- Visual QA Engineer (`8c595832-92c1-4161-90bc-c27b2290a5ee`): baseline 51/100; contrast and ranking collapse called out

I independently re-verified the category-count bug, AST copy, favicon 404, form fields, PERSONAL/Budget Cutoff colors, header heights, and ranking title widths rather than accepting those reviews alone.

---

## 8. Motion and accessibility plumbing

- `App` wraps `LazyMotion` with `domAnimation`. `RankingChart` uses `m.div layout`. Layout projection is not in `domAnimation`.
- `MotionConfig reducedMotion="user"` is present.
- Pairwise cards are buttons with `aria-pressed`. Keyboard A/B and arrows work on Decide unless focus is in a field or dialog.
- Weight sliders are labelled. Blend checkbox has an `id` and no `name`.
- No skip link. Briefing collapse has no `aria-expanded`. Two drawers share `id="bb-drawer-title"`.

---

## 9. What Phase 0 does not approve

Phase 0 does not approve a visual direction, landing, or screen redesign. Production landing implementation waits for Phase 1 correctness and the Phase 2 visual-direction gate.

`BARTER_BRIDGE_AUDIT.md` remains the historical record and was not overwritten.

---

## 10. Next gate

Setup and Phase 0 are complete as an evidence package. Required approval: **checkpoint 1 — Setup and Phase 0 audit**.

After that approval, Phase 1 should fix the personal category breakdown and AST explanations with failing tests first, and keep Bradley-Terry, seeded votes, provenance, costs, cap, and session-only choices unchanged.
