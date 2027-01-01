# Design Direction — Civic Intelligence Atelier

Date: 2027-01-01  
Branch: `feat/barter-bridge-visual-overhaul`  
Gate: Phase 2 visual-direction approval  
Status: **locked for implementation after this gate**. Production landing is not implemented in this phase.

This document records the approved creative direction. It does not replace [`PHASE_0_AUDIT.md`](./PHASE_0_AUDIT.md) or [`REFERENCE_ANALYSIS.md`](./REFERENCE_ANALYSIS.md). Phase 2 compositions live in [`phase2/`](./phase2/) and are design artifacts, not the production app.

---

## 1. What was explored

Three structurally distinct directions were composed for five rooms each: landing hero, application shell, Project Explorer, District Intelligence, and Decision Engine.

| Direction | Identity | Landing | Shell | Explorer | District | Engine |
|---|---|---|---|---|---|---|
| A · Architectural Editorial | Ivory/ink magazine | Serif funding question + elevation | Left rail + opposing studio | Featured plate + index | Ledger + budget story | Annotated 13-node drawing |
| B · Computational Intelligence | Plotter / force diagram | HUD readout + load diagram | Studio + telemetry | Specimen index + detail | Individual cost columns | Computation tree |
| C · Digital Atelier | Paper workshop | Paper-cut span | Opposing tickets | Unequal boards | Paper-length strips | Dashed bench tree |

Recolouring one layout three times was rejected. The landings, shells, explorers, and district boards keep different structures. Engine trees share civic topology because the existing 13-node AST is a product invariant.

Evidence:

- 1440×900: `screenshots/phase2-{a,b,c}-{landing,shell,explorer,district,engine}-1440.png`
- 390×844 landings: `screenshots/phase2-{a,b,c}-landing-390.png`
- Live comps: `http://localhost:5180/` during Phase 2

---

## 2. Independent review

Creative Director first verdict: **revise**. After composition, civic, and engine-tree fixes: **approve** writing this document.

Honest Phase 2 scores, not the 90/100 production gate:

| Direction | Creative Director | Visual QA |
|---|---:|---:|
| A Architectural Editorial | 72 | 70 |
| B Computational Intelligence | 66 | 65 |
| C Digital Atelier | 67 | 63 |

Civic Logic Reviewer: compositions may be cited after the Direction B ruler note distinguished allocation `$4.80M`, remaining `$0.20M`, cap `$5.0M`, proposal total `$7.4M`, and shortfall `$2.4M`.

These scores are comparison evidence. They are not production acceptance.

---

## 3. Locked direction

**Hybrid led by Architectural Editorial.**

Architectural Editorial is the product identity. It is the only direction that already reads as a civic resident ledger: a funding question, a constrained crossing, a magazine explorer, a rail that keeps the cap in view, and opposing Preference Studio panels.

Keep from A:

- Ivory canvas, ink type, sage kickers, copper for leftover work
- Instrument Serif for civic statements; Inter for UI; JetBrains Mono for catalog numbers
- Issue 01 explorer: one featured proposal, then an index
- Left-rail shell with cap, proposal total, and shortfall
- Ledger language and the 13-node engine with an accessible reading path

Keep from B:

- Proportional five-load drawing
- Mono metrics and score-formula disclosure
- Distinct telemetry for allocation, remaining, cap, proposal total, and shortfall
- Explicit skip-and-continue arithmetic

Keep from C:

- District as a physical fit story: what sits on the deck, what stays on the table
- Sage for funded length
- A separate mark for skipped Solar versus unfunded Library

Leave behind:

- B graph-paper HUD as application chrome
- C craft-board costume, washi tape, and palette-swatch decoration
- C equal lower explorer cards
- Lime as a project fill, tape, or large field
- Chip-row AST stacks
- Black-and-lime dashboard painting
- Fabricated metrics such as `72% Preference Match`

---

## 4. Visual identity

Movement: Civic Intelligence Atelier  
Thread: a civic span under tension. Two civic masses held by one constrained crossing.

The metaphor appears in the mark, the landing, selected diagrams, and a few transitions. It is not stamped on every card.

Landing question: **What should this district fund first?**

Published scarcity, always from `src/data/projects.ts` and the budget engine:

- Proposal total `$7.4M`
- Published cap `$5.0M`
- Shortfall versus proposals `$2.4M`
- Baseline allocation `$4.80M`
- Remaining `$0.20M`

Funded baseline: River Basin Flood Barrier & Drainage, Regional Emergency Medical Clinic, then Main Street Transit & Road Resurfacing after skipping Community Solar Power Microgrid. Public Library Digital & Tech Hub remains unfunded.

---

## 5. Tokens

Phase 2 establishes the intended production tokens. They are not yet applied to the running app. Current `src/styles/tokens.css` remains the live baseline until Phase 3.

### Light atelier

| Token | Value | Role |
|---|---|---|
| `--bb-canvas` | `#F3EEE3` | Ivory field |
| `--bb-paper` | `#FAF6EE` | Drawing plates and studio panels |
| `--bb-ink` | `#171512` | Primary type, rules, funded loads |
| `--bb-secondary` | `#5F5A52` | Supporting copy |
| `--bb-sage` | `#5B6754` | Kickers, funded district lengths |
| `--bb-copper` | `#8A4B2F` | Skipped Solar |
| `--bb-unfunded` | `#6B3A28` | Unfunded Library, distinct from skip |
| `--bb-hairline` | `rgba(23, 21, 18, 0.16)` | Editorial rules |
| `--bb-accent` | `#B8E92D` | Rare accent only: focus, one live state |
| `--bb-accent-ink` | `#4D6B00` | Accent text on ivory |

Dark theme may invert canvas and ink. It must not become a black-and-lime dashboard.

### Type

- Display: Instrument Serif
- UI: Inter
- Numbers: JetBrains Mono, tabular figures

Catalog costs, votes, scores, weights, and budget figures use mono. Civic questions and project titles use serif.

### Surfaces

- One ivory canvas
- Paper plates for drawings, inspectors, and opposing studio panels
- Hairline rules rather than card shadows as the default structure
- No equal five-card grids
- No generic donut dashboards

### Spacing and focus

Keep the existing 4/8/12/16/24/32/48 scale. Focus ring 3px. Lucide-react remains unless a custom mark is designed.

---

## 6. Motion language

Motion for React remains primary. CSS for simple transitions.

| Category | Job |
|---|---|
| Navigation | Room change; rail or studio state |
| Interaction | Pairwise choice, back, edit, inspector select |
| Data | Rank, allocation, and AST value changes after Simulate District |
| Spatial | Bridge or tree emphasis only when it explains a civic relation |
| Scroll | Landing arrival; not decorative parallax |

No animation without a job. `prefers-reduced-motion` is required. Three.js is allowed in Phase 3 only if the hero beats a high-quality static architectural composition, with static fallback, reduced-motion support, dynamic loading, and disposal.

---

## 7. Screen intent after this gate

Phase 3 implements landing, signature bridge visual, navigation, shell, and footer. Later phases keep individual art direction.

- **Landing:** cinematic editorial; real `$5.0M` / `$7.4M` / `$2.4M`; funded loads carried; skipped and unfunded off the span
- **Shell:** resident journey, not a SaaS sidebar clone; cap stays visible
- **Project Explorer:** asymmetric discovery
- **Preference Studio:** two opposing panels, tactile selection, progress, back/edit
- **My Priorities:** personal insight from actual selections
- **District Intelligence:** proposed, cap, allocated, remaining, skipped, unfunded
- **Decision Engine:** existing 13-node AST, spatial and honest, with an accessible tree
- **Methodology:** diagrams and expandable technical detail

Every number stays tied to engine output. Personal choices stay session-only. Seeded catalog votes stay labelled as demonstration figures.

---

## 8. Production conditions carried forward

These are not Phase 2 blockers. They are required in implementation:

- 90/100 visual acceptance on real screenshots
- Viewports 1440×900, 1280×720, 1024×768, 768×1024, 390×844, 320×740
- Readable civic diagrams at 390, not only stacked HTML totals
- Contrast-safe labels; do not place small ink on sage or clay
- Accessible tree beside the spatial AST
- Distinct skipped versus unfunded marks
- Keyboard focus, labels, and reduced motion
- No production landing duplication during Phase 2

---

## 9. Approval requested

Phase 2 creative direction is ready for the visual-direction approval gate.

Approve this hybrid, or return it with required changes. Do not start Phase 3 landing implementation until that approval is given.
