---
name: barter-bridge-civic-integrity
description: Use when changing Barter Bridge ranking, budget, AST, provenance, personal choices, district figures, explanations, or any civic number shown in the UI.
---

# Barter Bridge Civic Integrity

Every civic calculation must remain trustworthy. Never invent metrics, scores, percentages, or explanations that the engine did not produce.

## When to use

- Engine, budget, ranking, AST, or personal-summary changes
- Any UI that displays votes, scores, costs, weights, spend, remaining, or shortfall
- Civic Logic Reviewer audits
- Copy that explains a calculation

## Protected engines

Do not replace these unless a verified defect requires a narrow fix:

- Regularized Bradley–Terry ranking in `src/engine/ranking.ts` (`BRADLEY_TERRY_LAMBDA = 0.25`, mean-centered)
- Greedy `$5.0M` budget cutoff in `src/engine/budget.ts`
- Existing project costs and votes in `src/data/projects.ts`
- Seeded-vote district ranking and simulation behaviour
- Personal, seeded-district, and simulated provenance labels
- Session-only personal choices. Reducer memory only. Theme may use `localStorage`.

Baseline figures, derived from data:

- Proposal total `$7.4M`
- Cap `$5.0M`
- Shortfall versus all proposals `$2.4M`
- Baseline funded: Flood Barrier, Medical Clinic, then Road Resurfacing after skipping Solar
- Baseline spend `$4.80M`, remaining `$0.20M`

District score: `round((0.5 * votes/200 + 0.5 * categoryWeight) * 100) / 100`.

AST root `0.52` at baseline is `sum(projectScore * categoryWeight)`. Budget cutoff is a sibling node. It does not enter `0.52`.

## Confirmed defects to keep fixed

- Personal category breakdown must count resident selections, not catalog projects.
- Inspector copy must match `evaluateAst`. Root does not combine category scores and the budget cutoff.

## Presentation rules

- Distinguish cap, proposal total, allocated spend, remaining, and shortfall.
- Label provenance. Personal choices must not silently rewrite seeded district votes.
- Do not copy moodboard numbers such as `72% Preference Match` or `+8.4% Impact Score`.
- Charts stay custom SVG unless a later justified change is documented.
- A visual change that compromises civic correctness is a rejection.

## Required checks

Run from `barter-bridge/`:

```
npm test
npm run typecheck
npm run build
```

Add regression tests before visual expansion. Civic Logic Reviewer can reject misleading data presentation.
