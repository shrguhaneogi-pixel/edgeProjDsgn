# The Barter Bridge
> **Civic Budget Prioritization Studio & AST Decision Engine**  
> Turn competing municipal infrastructure proposals into an inspectable trade-off and budget cutoff model.

![Stack](https://img.shields.io/badge/stack-React_19_|_TypeScript_|_Tailwind_v4_|_Motion-4D6B00)

---

## 1. Product Overview & Scarcity Model
The Barter Bridge is a civic budget prioritization studio for districts where desirable infrastructure proposals exceed available capital. Instead of unconstrained ratings, residents make structured pairwise trade-offs and inspect how individual preferences, seeded district votes, policy category weights, and a hard budget cap interact.

- **Fixed Scarcity:** Five municipal proposals request **$7.4M** combined against a **$5.0M** district cap, creating an intentional **$2.4M funding shortfall**.
- **Single Source of Truth (`src/data/projects.ts`):** Project definitions, costs, seeded district baseline votes, default category weights, and comparison schedules are centralized with explicit provenance tags (`personal`, `seeded-district`, `simulated`).
- **Session Privacy & Data Separation:** Personal pairwise choices remain in browser reducer memory and clear on reset or reload. They never mutate seeded district votes; they enter the district simulation only when the user opts in via **Blend my ballot into simulation**.

---

## 2. Core Engines & Architecture
- **Regularized Bradley–Terry Ranking (`src/engine/ranking.ts`):** Computes personal priority scores from pairwise choices using `P(i beats j) = sigmoid(s_i - s_j)` with L2 regularization (`lambda = 0.25`) and zero mean-centering. Supports the default **5-pair quick pass** (connected cycle across all 5 projects) and an optional **10-pair full pass** (full round-robin), keeping scores finite for undefeated/winless projects and flagging ties or incomplete ballots.
- **Deterministic Budget Cutoff Solver (`src/engine/budget.ts`):** Evaluates ranked projects in priority order against the `$5.0M` cap, funding affordable proposals until remaining funds cannot cover the next project, and reporting cumulative spend, remaining balance, `$2.4M` shortfall, and per-project skip/funding reasons.
- **Policy Simulation & AST Engine (`src/engine/simulation.ts`, `src/engine/ast.ts`):** Recalculates district scores (`0.5 × (votes / 200) + 0.5 × categoryWeight`, rounded to two decimals), rank deltas (`+n` / `-n` / `0`), and a full 13-node AST (`ROOT`, `OPERATOR`, `BUDGET_CUTOFF`, 5 `CATEGORY` nodes, and 5 `PROJECT_LEAF` nodes) where every `childrenId` resolves to a node.

---

## 3. Studio Views & Key Components
1. **1. Decide:**
   - `ProjectBriefing`: Collapsible, searchable, category-filterable briefing strip with detail drawers for all five proposals.
   - `PairwiseChoiceCard` + `DecisionBridge`: Semantic `<button>` pairwise stage with an interactive SVG decision bridge (`motion/react` `pathLength`/`pathOffset` animation), keyboard voting (`A`/`B`, `ArrowLeft`/`ArrowRight`), 5-pair/10-pair mode switch, and Back/Edit navigation.
   - `PersonalSummary`: Regularized Bradley–Terry ranking, tie/uncertainty indicators, personal `$5.0M` cutoff status, choice history, and CTA into simulation.
2. **2. Simulate & Inspect:**
   - `RankingChart`: Animated horizontal ranking bars (`motion/react` `layout`) grouped above and below the `$5.0M Funding Cutoff Line`, displaying rank badges, greedy-skip explanations, and rank deltas.
   - `ASTCanvasSVG` + `ASTNodeInspector`: Pan/zoom SVG decision tree with keyboard traversal, plain-language node inspector, accessible category weight sliders, opt-in personal ballot blend switch, and `ARIATreeFallback` (`role="tree"`) for narrow viewports and screen readers.
3. **Methodology Drawer (`MethodologyDrawer`):**
   - Explains the `$5.0M` scarcity cap, regularized Bradley–Terry math, seeded vs. simulated boundaries, and session limitations, and hosts the in-app **Test runner** tab.

---

## 4. Visual System & Hub Integration
- **Stack:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide icons, and `motion/react` (`LazyMotion` + `domAnimation` + `<MotionConfig reducedMotion="user">`). No Three.js, React Three Fiber, or GSAP.
- **Civic Intelligence Atelier Tokens (`src/styles/tokens.css`, `src/design/tokens.ts`):** Scoped `--bb-*` tokens for light (warm ivory `#F7F5F0`, ink `#111315`, lime-ink `#4D6B00`) and dark (obsidian `#0E1012`, ivory `#F4F2EC`, electric lime `#C8FF2E`) modes, with tabular monospace figures (`tabular-nums`).
- **Hub Compatibility (`src/design/theme.ts`):** Syncs with `html[data-theme]` and `localStorage["edge-theme"]` from the `edgeProjDsgn` hub, falls back to `prefers-color-scheme`, provides a standalone Light/Dark toggle, and reserves safe-area clearance for the shared floating utility dock.

---

## 5. Local Development & Verification

```bash
cd barter-bridge

# Install locked dependencies
npm ci

# Start dev server (Port 5173, base /barter-bridge/)
npm run dev

# Typecheck
npm run typecheck

# Run full test suite (demo, accessibility, engine, correctness)
npm test

# Production build
npm run build
```

---

## 6. Seeded Municipal Proposals ($7.4M Requested vs. $5.0M Cap)
1. **River Basin Flood Barrier & Drainage** — Safety · `$2.1M` · 185 seeded votes
2. **Community Solar Power Microgrid** — Sustainability · `$1.8M` · 162 seeded votes
3. **Main Street Transit & Road Resurfacing** — Infrastructure · `$1.2M` · 140 seeded votes
4. **Regional Emergency Medical Clinic** — Health · `$1.5M` · 175 seeded votes
5. **Public Library Digital & Tech Hub** — Education · `$0.8M` · 110 seeded votes

Baseline priority order funds `#1` Flood Barrier (`$2.1M`), `#2` Medical Clinic (`$1.5M`), skips `#3` Solar Microgrid (`$1.8M` exceeds remaining `$1.4M`), and funds `#4` Road Resurfacing (`$1.2M`) for `$4.8M` spent and `$0.2M` remaining.
