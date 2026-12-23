# Sacrificial Pathways — Topographic Flood Routing

> Illustrative catchment simulation. Results are not hydraulically validated and must not be used for operational decisions.

Compare channel depth and total exposure across four sectors at the same inflow and water-level offset. Lower channel depth does not guarantee lower exposure. Exposure is a risk-weighted asset value, not predicted damage or avoided loss.

## Implemented

- Canvas 2D topographic map (`TerrainCanvas2D`) with river and bypass styling, a gate marker, flow particles, and sector click selection.
- If the 2D context is missing, the page shows `Canvas 2D is unavailable. Equivalent sector elevation and inundation data is shown below.` and the elevation table.
- Gate toggle, discharge slider, and water-level offset slider (`RouteSelector`). Both sliders have labels.
- Flow telemetry card with Manning velocity and the demo weir diversion estimate.
- Consequence analyzer for Downtown Commercial Core ($240M), Waterfront Industrial Park ($110M), North Heights Residential ($180M), and Valley Sacrificial Retention Basin ($15M).
- Accessible elevation table and keyboard shortcuts: `1-3` scenarios, `G` gate, `A` table, `T` unit tests, `R` reset.
- Reduced-motion handling that pauses flow animation when `prefers-reduced-motion: reduce` matches.
- In-app hydraulic test modal and CLI `npm run test:hydraulics`.
- Source-level `npm run test:a11y` checks. Those checks are not browser tests and not screen-reader tests.

The demo estimates head as `max(0, (Q − 800) / 350)`. Open-gate diversion `Qd` is capped at 45% of inflow and rounded to 0.1 m³/s. A closed gate diverts nothing. Channel depth is reduced by `Qd / 380`, rounded to 0.01 m, with a 0.5 m floor. Basin water level is `7.0 + Qd / 250` m.

On load, `createInitialState()` selects Scenario B (`scenario-bypass-active`): 1,600 m³/s, gate **OPEN**, zero offset.

Fixed zero-offset regression values used by the hydraulic suite:

| Inflow | Gate closed | Gate open |
|---|---|---|
| 800 m³/s | 0 diverted, depth 1.50 m, exposure $0 | same, because head is zero |
| 1,600 m³/s | depth 3.50 m, exposure $227.90M | 95.4 m³/s diverted, depth 3.25 m, exposure $184.85M |
| 2,400 m³/s | depth 5.50 m, exposure $350.00M | 269.8 m³/s diverted, depth 4.79 m, exposure $360.80M |

At 1,600 m³/s with the gate open, basin inundation is 0.38 m.

## Tests: not 5/5

`runFlowCalculatorUnitTests()` currently returns **10** named checks: Manning velocity, closed-gate diversion, open-gate diversion, sector risk, then a gate comparison and a flow-conservation check at 800, 1,600, and 2,400 m³/s. A **5/5** result is not the current suite size. Earlier notes that counted five assertions are historical.

`npm run test:hydraulics` prints each result and exits 0 only if at least one check ran and every check passed. These are software regression checks for the illustrative model.

Screen-reader announcements: **NOT VERIFIED**. No screen reader was used for this README.

## Proposed, not implemented

- Live river gauges, weather feeds, or GIS services
- Hydraulically validated routing
- 3D / WebGL terrain
- Operational flood-control use

## Run

Local development port is **5177**. The suite hub is on **5180**.

```bash
npm ci
npm run dev
npm run typecheck
npm run test:hydraulics
npm run test:a11y
npm run build
```

Open `http://localhost:5177/sacrificial-pathways/` after `npm run dev`.

## Two-minute demonstration

1. Start the app. The default state is Scenario B, gate OPEN, 1,600 m³/s. Channel depth is 3.25 m and modeled exposure is $184.85M.
2. Press `1` or select Scenario A. The gate closes. Channel depth is 3.50 m and modeled exposure is $227.90M.
3. Press `G` to open the gate again, or inspect the telemetry card for diverted flow and Manning velocity.
4. Set discharge to 2,400 m³/s at zero offset. Opening the gate lowers channel depth and raises total modeled exposure.
5. Press `A` for the elevation table. Press `T` and run the in-app suite. Expect 10 checks, not 5.
