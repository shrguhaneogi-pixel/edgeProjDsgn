# The Barter Bridge — Design Specification & Architecture Notes

> **Version:** 3.0  
> **Status:** Implemented (Civic Intelligence Atelier Overhaul)  
> **Domain:** Civic Budget Prioritization Studio & AST Decision Engine  

---

## 1. Product Intent & Guardrails
The Barter Bridge is an editorial civic budget prioritization studio—not a peer-to-peer barter marketplace. It turns competing municipal capital proposals into an inspectable trade-off and budget cutoff model.

**Non-Negotiable Invariants:**
- **Fixed Scarcity:** `$5.0M` district cap against `$7.4M` in combined proposals (`$2.4M` funding shortfall). Never inflate the cap or alter project costs to sum to `$5.0M`.
- **Provenance Separation:** Explicitly distinguish `personal`, `seeded-district`, and `simulated` states. Personal choices never rewrite seeded district votes; they enter the simulated district ranking only via the opt-in **Blend my ballot into simulation** toggle (default `false`).
- **Lightweight Client Stack:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide icons, interactive SVG, and `motion/react`. No Three.js, React Three Fiber, or GSAP.
- **Deterministic Offline Execution:** All calculations run locally in memory with zero external API keys.

---

## 2. Information Architecture (3 Focused Modes)
1. **Compact Studio Header:** Minimal bridge mark, title, live scarcity readout (`$5.0M District Cap vs $7.4M Proposed · $2.4M Shortfall`), segmented mode switcher (**1. Decide** | **2. Simulate & Inspect**), **Methodology** drawer trigger, **Reset**, and standalone **Light/Dark** theme fallback. Preserves `EcosystemNav`.
2. **Mode 1 — Decide:**
   - Filterable, collapsible **Project Briefing** strip with search, category filter, and per-project detail drawer.
   - Pairwise stage with native `<button>` cards, cost/category trade-off callout, **5-pair quick pass** / **10-pair full pass** toggle, keyboard shortcuts (`A`/`B`, `ArrowLeft`/`ArrowRight`), Back/Edit controls, and the reactive SVG **Decision Bridge**.
   - **Personal Priorities** panel displaying regularized Bradley–Terry scores, tie/uncertainty flags, personal `$5.0M` cutoff status, choice history, and a direct CTA into Mode 2.
3. **Mode 2 — Simulate & Inspect:**
   - Provenance banner separating **Seeded District Baseline** from **Simulated Policy Outcome**.
   - **Ranking and $5.0M Cutoff Chart:** `motion/react` `layout`-animated bars grouped above and below the `$5.0M Funding Cutoff Line`, showing rank badges, rank deltas, and explicit greedy-skip reasons (e.g., `#4 funded after skip` / `#3 exceeds remaining budget`).
   - **Node Inspector & Policy Weights:** Plain-language inspector for the selected AST node, opt-in personal ballot blend checkbox, accessible category weight sliders, and **Reset Weights**.
   - **Interactive SVG AST Canvas:** 13-node tree (`ROOT`, `OPERATOR`, `BUDGET_CUTOFF`, 5 `CATEGORY`, 5 `PROJECT_LEAF`), pan/zoom/reset controls, synchronized edge highlighting, keyboard navigation, and a mobile/screen-reader `ARIATreeFallback` (`role="tree"`).
4. **Mode 3 — Methodology Drawer:**
   - Focus-trapped, Escape-closable drawer documenting the scarcity model, Bradley–Terry regularization, seeded-data boundaries, limitations, and the in-app **Test runner** tab.

---

## 3. Visual System & Tokens ("Civic Intelligence Atelier")
All custom properties are scoped under `--bb-*` in `src/styles/tokens.css` and mirrored in `src/design/tokens.ts` so zero styles leak into sibling `edgeProjDsgn` apps:

- **Light Mode (Civic Atelier Ivory):** Canvas `#F7F5F0`, paper `#FFFFFF`, ink `#111315`, secondary `#5A615E`, hairline `rgba(17, 19, 21, 0.12)`, accent `#B8E92D`, high-contrast lime-ink `#4D6B00`.
- **Dark Mode (Civic Atelier Ink):** Canvas `#0E1012`, surface `#171A1D`, ink `#F4F2EC`, secondary `#9AA39E`, hairline `rgba(244, 242, 236, 0.12)`, accent `#C8FF2E`.
- **Typography:** Editorial serif display headings (`Instrument Serif` with Georgia fallback), geometric sans UI copy (`Inter`), and tabular monospace (`JetBrains Mono`, `font-variant-numeric: tabular-nums`) for all currency, weights, deltas, and AST values.
- **Hub Sync & Clearance:** Reads `html[data-theme]` and `localStorage["edge-theme"]` on mount (falling back to `prefers-color-scheme`), and reserves right/bottom safe-area clearance (`--bb-dock-clearance: 72px`) for the shared floating dock.

---

## 4. Decision Mathematics
1. **Regularized Bradley–Terry (`src/engine/ranking.ts`):**
   - Pairwise win probability: $\Pr(i \succ j) = \sigma(s_i - s_j)$.
   - Minimizes negative log-likelihood plus $L_2$ penalty $\lambda \sum_i s_i^2$ ($\lambda = 0.25$) over 400 gradient-descent steps with zero mean-centering, guaranteeing finite scores even for undefeated or winless proposals.
   - Ties contribute $0.5$ to each side; incomplete schedules and tied scores are explicitly flagged.
2. **District Scoring (`src/engine/simulation.ts`):**
   - $\text{Score}(P_i) = \text{round}\big((0.5 \cdot \frac{\text{votes}_i}{200} + 0.5 \cdot W_{c(i)}) \cdot 100\big) / 100$.
   - When `includePersonalInSimulation` is enabled, each project's effective votes blend 50% seeded votes with 50% normalized personal Bradley–Terry score scaled to `200`.
3. **Priority-Order Greedy Budget Cutoff (`src/engine/budget.ts`):**
   - Walks projects in simulated rank order against `$5,000,000`, funding a project if and only if its cost fits within the remaining unallocated balance.

---

## 5. Motion, Accessibility & Responsive Rules
- **Motion:** Wrapped in `<MotionConfig reducedMotion="user">` and `<LazyMotion features={domAnimation}>`. Uses compositor-friendly `m` transitions (`pathLength`/`pathOffset` on `DecisionBridge`, `layout` on `RankingChart`).
- **Accessibility:** Native `<button type="button">` cards, focus-trapped Escape-closable drawer/modal, labeled range sliders, keyboard-navigable SVG AST nodes, and an accessible `role="tree"` fallback.
- **Responsive Breakpoints:** Verified across `1440x900`, `1280x720`, `768x1024`, `390x844`, and `320x740` in both light and dark modes with zero horizontal overflow.

---

## 6. Known Limitations
- Personal choices persist only in client reducer memory for the active session (cleared on reload or Reset).
- District votes and five proposals come from a deterministic seeded demo dataset rather than a live municipal backend.
- Greedy priority-order cutoff can fund a lower-ranked cheaper proposal after skipping a higher-ranked proposal that exceeds the remaining cap.
