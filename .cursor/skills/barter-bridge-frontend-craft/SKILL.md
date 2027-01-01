---
name: barter-bridge-frontend-craft
description: Use when implementing Barter Bridge architecture, components, routing, state, motion, performance, accessibility, or dependencies during the Civic Intelligence Atelier overhaul.
---

# Barter Bridge Frontend Craft

Keep the existing client stack and engines. Rebuild information architecture as in-app views. Do not restart the architecture.

## When to use

- Landing, shell, screens, components, tokens, or motion implementation
- Dependency, performance, or accessibility work
- Frontend Architect reviews

## Stack and routing

- React 19, Vite 6, TypeScript 5, Tailwind 4, Motion 15, lucide-react
- No React Router. View state stays in the app reducer.
- Base path remains `/barter-bridge/`. Dev and preview port `5173`.
- Theme sync: `html[data-theme]` and `localStorage["edge-theme"]`.
- Tokens: `--bb-*`
- Persistence of choices: reducer memory only

Primary nav later: Explore, Participate, Insights, Methodology, About. Landing is the first view.

Journey: Discover, Explore, Compare, Understand, Simulate, Inspect, Decide.

## Engineering rules

- Correctness, accessibility, and performance outrank decoration.
- `RankingChart` layout animation currently uses Motion `layout` while `LazyMotion` loads `domAnimation`. Layout needs `domMax` if layout animation ships.
- Form fields need `id` and `name`. Provide a favicon.
- Three.js only if the hero beats a high-quality static architectural composition. Require static fallback, reduced-motion, dynamic import after first paint, DPR clamp, pause offscreen, and full disposal. No React Three Fiber unless Three.js alone cannot deliver the scene.
- Do not add GSAP or amCharts unless a later justified need is documented.
- Scope changes to `barter-bridge/` and authorized `.cursor/` config. Do not edit sibling apps.

## TDD and verification

Phase 1 and later engine-adjacent UI: write failing tests first, then fix.

Before claiming a milestone:

```
npm test
npm run typecheck
npm run build
```

Browser-verify the resident journey. Capture screenshots at required viewports in later phases.

## Git

Local commits after verified milestones are authorized by the overhaul directive. No push, PR, merge, force, or deploy.
