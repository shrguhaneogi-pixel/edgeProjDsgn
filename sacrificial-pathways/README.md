# Sacrificial Pathways — Topographic Flood Routing

> **Cinematic Hydraulic Flood Diversion Command Center & Risk Consequence Simulator**  
> Compare the effects of a bypass gate in a fictional catchment. Results are illustrative and not hydraulically validated.

![Status](https://img.shields.io/badge/status-complete-success) ![Stack](https://img.shields.io/badge/stack-React%2019%20%7C%20TypeScript%20%7C%20Vite-blue) ![Accent](https://img.shields.io/badge/accent-%23FF3D00-orange)

---

## 1. Product Overview

**Sacrificial Pathways** is a design-first, deterministic geospatial flood command prototype. It simulates urban catchment terrain contours, hydraulic flow velocity vectors, sacrificial weir diversion gate mechanics, and sectoral asset valuation risk exposure.

Compare channel depth and total exposure across four sectors at the same inflow and water-level offset. Lower channel depth does not guarantee lower exposure. Exposure is a risk-weighted asset value, not predicted damage or avoided loss. Do not use this demo for operational decisions.

---

## 2. Key Features & Signature Interactions

1. **HTML5 Canvas 2D Topographic Elevation Workspace (`TerrainCanvas2D`):**
   - 2.5D topographic contour rendering (`#30363D`, `#4A5568`).
   - Main river hydraulic channel (`#00A3FF`) & Sacrificial Bypass Channel (`#FF3D00`).
   - Interactive Sacrificial Gate marker (`OPEN` vs `CLOSED`).
   - Real-time hydraulic flow particle animation along active channels.
   - Interactive click selection of sectors directly on the canvas.

2. **Hydraulic Physics & Formula Breakdown (`FlowTelemetryCard`):**
   - **Manning's Kinematic Velocity Equation:** $V = \frac{1}{n} R_h^{2/3} S_0^{1/2}$ ($n = 0.035$, $S_0 = 0.004$).
   - **Broad-Crested Weir Diversion Flow Equation:** $Q_{sacrificial} = C_d \cdot b \cdot \max(0, h_{river} - h_{gate})^{3/2}$ ($C_d = 1.84$, $b = 15.0\text{ m}$).
   - The demo estimates head as `max(0, (Q − 800) / 350)`. Open-gate diversion `Qd` is capped at 45% of inflow and rounded to 0.1 m³/s; a closed gate diverts nothing. Channel depth is reduced by `Qd / 380` rounded to 0.01 m, subject to a 0.5 m depth floor. Basin water level is `7.0 + Qd / 250` m, measured from the same datum as its 7.0 m ground elevation.

3. **Sector Consequence & Asset Valuation Analyzer (`ConsequenceAnalyzer`):**
   - Real-time exposure breakdown cards for Downtown Commercial Core ($240M), Waterfront Industrial Park ($110M), North Heights Residential ($180M), and Sacrificial Agricultural Basin ($15M).
   - Dynamic asset risk exposure valuation ($USD) and status badges (`SAFE` | `WARNING` | `CRITICAL`).
   - Clear sacrificial bypass channel trade-off summary card.

4. **Accessibility & Complete System States:**
   - **Accessible Table Fallback (`AccessibleElevationTable`):** Full ARIA table structure (`role="table"`) with sortable headers and live region announcements (`aria-live="polite"`).
   - **Global Keyboard Navigation:** Shortcuts <kbd>1-3</kbd> (scenarios), <kbd>G</kbd> (gate toggle), <kbd>A</kbd> (accessible table), <kbd>T</kbd> (unit tests), <kbd>R</kbd> (reset).
   - **Reduced Motion Support:** Listens to `prefers-reduced-motion: reduce` to pause flow animations.
   - **Interactive In-App Unit Test Suite (`TestRunnerModal`):** Checks calculation results and flow conservation.

---

## 3. Visual Identity & Design Tokens

- **Surface Background:** `#0D1117` (Deep Charcoal Command Palette)
- **Panel Surface:** `#161B22` (Raised Surface)
- **Border Surface:** `#30363D`
- **Primary Accent:** `#FF3D00` (Electric Orange — Sacrificial Bypass Path & Gate)
- **Hydraulic Water Accent:** `#00A3FF` (Main Channel Stream)
- **Status Danger:** `#FF2A6D` (Critical Inundation Risk)
- **Status Warning:** `#FFAB00` (Moderate Inundation Risk)
- **Status Safe:** `#00E676` (Protected Sector Elevation)
- **Focus Indicator:** 2px solid `#FF3D00` focus outline with 2px offset.

---

## 4. Run & Validation Commands

From the `sacrificial-pathways/` project directory:

```bash
# Install locked dependencies
npm ci

# Start development server (Port 5177)
npm run dev

# Run the TypeScript type check
npm run typecheck

# Compile production build
npm run build
```

### Hydraulic tests without a browser

After installing this app's dependencies, run `npm run test:hydraulics` here or
`npm --prefix sacrificial-pathways run test:hydraulics` from the repository root.
This runs the same assertions as the in-app test modal, prints each result, and
exits zero only if at least one test ran and all passed. These are software regression
checks for the illustrative model, not hydraulic validation.

---

## 5. Two-Minute Demonstration Script

1. **Intake & Baseline State (0:00 - 0:30):**
   - Launch the application (`npm run dev`), select **Scenario A** and reset the simulation to use 1,600 m³/s at zero offset.
   - With the gate **closed**, channel depth is **3.50 m**, basin inundation is zero and total modeled exposure is **$227.90M**.

2. **Sacrificial Bypass Channel Diversion (0:30 - 1:00):**
   - Press <kbd>G</kbd> or click **"OPEN Sacrificial Bypass Gate (#FF3D00)"**.
   - Observe the Canvas 2D visualizer light up the bypass channel in Electric Orange (`#FF3D00`). Flow particles redirect into the Agricultural Retention Basin.
   - With the gate **open**, **95.4 m³/s** is diverted. Channel depth falls **0.25 m** to **3.25 m**, basin inundation reaches **0.38 m** and total modeled exposure falls to **$184.85M**.

3. **Formula & Consequence Inspection (1:00 - 1:30):**
   - Inspect the **Flow Telemetry Math Card** showing live calculations for Manning's Kinematic Velocity $V$ and Weir Discharge $Q_{sacrificial}$.
   - Review the **Consequence Analyzer** at 800 m³/s (no diversion) and 2,400 m³/s (lower channel depth but higher total exposure with the gate open) at zero offset.

4. **Accessibility & Test Suite Verification (1:30 - 2:00):**
   - Press <kbd>A</kbd> to switch to the **Accessible Table Fallback** (`role="table"`). Demonstrate keyboard column sorting and screen reader announcements (`aria-live="polite"`).
   - Press <kbd>T</kbd> to launch the **Hydraulic Engine Unit Test Suite**. Click **"Run Hydraulic Unit Test Suite"** and inspect each result.
