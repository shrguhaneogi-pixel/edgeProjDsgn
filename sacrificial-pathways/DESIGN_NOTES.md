# Sacrificial Pathways — Design Notes & Specification

## 1. Product Promise
Compare the effects of a bypass gate across four sectors. Results are illustrative and not hydraulically validated. They are not operational guidance.

## 2. Core User Journey
1. **Intake & Baseline Assessment (0-15s):** Select Scenario A at 1,600 m³/s with zero offset to view the closed-gate baseline.
2. **Scenario Comparison (15-45s):** Operator toggles between Scenario A (Baseline Natural Channel Overflow) and Scenario B (Sacrificial Bypass Channel Activated).
3. **Interactive Control & Gate Manipulation (45-90s):** Operator adjusts water discharge rate ($1000 - 2500\text{ m}^3/\text{s}$) and manually toggles the Sacrificial Diversion Gate (`#FF3D00`).
4. **Consequence Analysis (90-120s):** Compare diverted flow rate, main channel depth and total modeled exposure with the gate closed and open at the same discharge and offset. Exposure can rise, fall or stay unchanged.
5. **Accessible Audit & Export (120s+):** Operator switches to the tabular fallback (`AccessibleElevationTable`) or runs automated system validation unit tests.

## 3. Screen Inventory
- **Screen 1: Topographic Flood Command Center (Main Canvas workspace)**
  - Top Bar: Basin Name ("Val-des-Monts Urban Catchment"), Surge Peak Status indicator, Scenario Selector (`Baseline` vs `Bypass Sacrificial` vs `Extreme Overtopping`).
  - Left Panel: Hydraulic Controls (Discharge slider $Q$, Gate Status Toggle, Water Level Offset $h_{base}$).
  - Center Canvas: HTML5 Canvas 2D Topographic Elevation Surface with 2.5D contours, hydraulic vector arrows, sector markers, and sacrificial channel path (`#FF3D00`).
  - Right Panel: Sector Consequence & Asset Exposure Inspector (Downtown, Industrial, Residential, Agricultural Sacrificial Zone).
  - Bottom Bar: Live Telemetry & Manning's Kinematic Flow Equation breakdown.
- **Screen 2: Accessible Sector Elevation & Inundation Data Matrix (`AccessibleElevationTable`)**
  - Accessible HTML Table (`role="table"`) listing all terrain sectors with elevation ($Z$), water depth ($h$), flow velocity ($V$), exposed asset value, and risk status.
- **Screen 3: Unit Test & Verification Modal (`TestRunnerModal`)**
  - Live in-app test suite checking hydraulic calculations, gate diversion logic, and state transitions.

## 4. Visual North Star & Design Tokens
Cinematic terrain-analysis table: charcoal/navy controls (`#0D1117`, `#161B22`), warm mineral terrain elevation surface (`#1E2640` to `#3B486B`), electric orange route overlays (`#FF3D00`), restrained hydraulic blue water (`#00A3FF`), critical warning red (`#FF2A6D`), safe green (`#00E676`).

- **Background Surfaces:**
  - `surface-bg`: `#0D1117`
  - `surface-card`: `#161B22`
  - `surface-border`: `#30363D`
- **Color Palette:**
  - `accent-sacrificial`: `#FF3D00` (Electric Orange - Primary Brand & Sacrificial Gate)
  - `accent-water`: `#00A3FF` (Hydraulic Water Overlay)
  - `accent-contour`: `#4A5568` (Elevation Contour Lines)
  - `status-danger`: `#FF2A6D` (High Inundation Risk)
  - `status-safe`: `#00E676` (Protected Sector)
  - `text-primary`: `#F0F6FC`
  - `text-muted`: `#8B949E`
- **Typography & Spacing:**
  - Monospace font (`JetBrains Mono`, `Fira Code`, `ui-monospace`) for numerical telemetry.
  - Sans-serif font (`Inter`, `system-ui`, `-apple-system`) for controls and headers.
  - Spacing scale: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`.

## 5. Data Visualization Math & Logic
- **Terrain Surface Elevation Grid $Z(x,y)$:**
  $$Z(x, y) = Z_{base} + A_1 \cdot \cos(k_x x) \cdot \sin(k_y y) - d_{channel}(x,y)$$
- **Manning's Hydraulic Flow Velocity $V$:**
  $$V = \frac{1}{n} R_h^{2/3} S_0^{1/2}$$
  Where $n = 0.035$ (paved channel), $S_0 = |\nabla Z|$ (elevation gradient).
- **Sacrificial Channel Weir Diversion Flow $Q_{sacrificial}$:**
  $$Q_{sacrificial} = C_d \cdot b \cdot \max(0, h_{river} - h_{gate})^{3/2}$$
  The demo uses $C_d = 1.84$, $b = 15\text{ m}$ and estimated head `max(0, (Q − 800) / 350)`. Diversion `Qd` is capped at 45% of inflow. The channel depth reduction is `Qd / 380` before the depth floor, and basin water level is `7.0 + Qd / 250` m.
- **Sector Net Inundation Risk Score:**
  Sector depth is water level above ground, floored at zero. Risk is `round(100 × min(1, depth / (threshold + 1)))` with lengths in metres. Exposure is asset value times this percentage, not measured damage.

## 6. Unverified Assumptions & Risk Mitigation
- *Assumption:* High-resolution elevation raster GIS data requires Mapbox/Cesium GL keys.
- *Mitigation:* Built-in deterministic procedural 2D elevation grid with spline interpolation. 100% offline, zero API keys needed.

## 7. Accessibility & WCAG 2.1 AA Compliance
- Contrast ratio $\ge 4.5:1$ across dark background and status colors.
- Keyboard navigation with explicit focus outlines (`ring-2 ring-[#FF3D00]`).
- Screen reader ARIA live updates (`aria-live="polite"`) when gate or scenario changes.
- Tabular data fallback (`AccessibleElevationTable`) for screen reader users unable to view canvas.
- Respects `prefers-reduced-motion: reduce`.
