import { INITIAL_SECTOR_ASSETS } from '../data/demoTerrainScenarios';
import {
  calculateManningVelocity,
  calculateSacrificialWeirFlow,
  calculateSectorRisk,
  recalculateHydraulicTelemetry,
  totalExposureUsd
} from './flowCalculator';

export interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

export function runFlowCalculatorUnitTests(): TestResult[] {
  const results: TestResult[] = [];

  // Test 1: Manning Velocity Calculation
  try {
    const v = calculateManningVelocity(0.004, 0.035, 2.5);
    const passed = v > 0 && v < 10;
    results.push({
      name: "Manning's Kinematic Velocity Calculation",
      passed,
      message: passed
        ? `Velocity correctly evaluated to ${v} m/s`
        : `Velocity output invalid: ${v}`
    });
  } catch (err: unknown) {
    results.push({
      name: "Manning's Kinematic Velocity Calculation",
      passed: false,
      message: err instanceof Error ? err.message : String(err)
    });
  }

  // Test 2: Sacrificial Weir Flow Gate Closed
  try {
    const qClosed = calculateSacrificialWeirFlow('CLOSED', 1600);
    const passed = qClosed === 0;
    results.push({
      name: 'Sacrificial Weir Flow (Gate CLOSED)',
      passed,
      message: passed
        ? 'Diverted flow is exactly 0 m³/s when gate is CLOSED'
        : `Expected 0 m³/s, got ${qClosed} m³/s`
    });
  } catch (err: unknown) {
    results.push({
      name: 'Sacrificial Weir Flow (Gate CLOSED)',
      passed: false,
      message: err instanceof Error ? err.message : String(err)
    });
  }

  // Test 3: Sacrificial Weir Flow Gate Open
  try {
    const qOpen = calculateSacrificialWeirFlow('OPEN', 1600);
    const passed = qOpen === 95.4;
    results.push({
      name: 'Sacrificial Weir Flow (Gate OPEN)',
      passed,
      message: passed
        ? `Diverted flow evaluated to ${qOpen} m³/s`
        : `Expected 95.4 m³/s, got ${qOpen} m³/s`
    });
  } catch (err: unknown) {
    results.push({
      name: 'Sacrificial Weir Flow (Gate OPEN)',
      passed: false,
      message: err instanceof Error ? err.message : String(err)
    });
  }

  // Test 4: Sector Inundation & Risk Score Valuation
  try {
    const downtown = INITIAL_SECTOR_ASSETS[0]; // Downtown elevation 8.5m
    const safeRisk = calculateSectorRisk(downtown, 8.0); // Water level 8.0m (below elevation)
    const critRisk = calculateSectorRisk(downtown, 10.5); // Water level 10.5m (2.0m depth)

    const passed =
      safeRisk.riskStatus === 'SAFE' &&
      safeRisk.inundationDepthMeters === 0 &&
      critRisk.riskStatus === 'CRITICAL' &&
      critRisk.exposedAssetValueUsd > 0;

    results.push({
      name: 'Sector Risk & Asset Valuation Assessment',
      passed,
      message: passed
        ? `Safe state depth 0m, Critical state depth ${critRisk.inundationDepthMeters}m ($${(critRisk.exposedAssetValueUsd / 1e6).toFixed(1)}M exposed)`
        : 'Sector risk evaluation mismatch'
    });
  } catch (err: unknown) {
    results.push({
      name: 'Sector Risk & Asset Valuation Assessment',
      passed: false,
      message: err instanceof Error ? err.message : String(err)
    });
  }

  // Fixed zero-offset regression cases, independent of generated scenario descriptions.
  const cases = [
    { q: 800, diverted: 0, drop: 0, closedDepth: 1.50, openDepth: 1.50, closedUsd: 0, openUsd: 0 },
    { q: 1600, diverted: 95.4, drop: 0.25, closedDepth: 3.50, openDepth: 3.25, closedUsd: 227_900_000, openUsd: 184_850_000 },
    { q: 2400, diverted: 269.8, drop: 0.71, closedDepth: 5.50, openDepth: 4.79, closedUsd: 350_000_000, openUsd: 360_800_000 }
  ];
  for (const expected of cases) {
    const { q } = expected;
    const name = `Gate comparison at ${q} m³/s`;
    try {
      const closed = recalculateHydraulicTelemetry(q, 'CLOSED', 0, INITIAL_SECTOR_ASSETS);
      const open = recalculateHydraulicTelemetry(q, 'OPEN', 0, INITIAL_SECTOR_ASSETS);
      const closedUsd = totalExposureUsd(closed.sectorRisks);
      const openUsd = totalExposureUsd(open.sectorRisks);
      const closedDepth = closed.telemetry.downstreamDepthMeters;
      const openDepth = open.telemetry.downstreamDepthMeters;
      const { divertedFlowM3PerSec, depthReductionMeters } = open.telemetry;
      results.push({
        name,
        passed: closed.telemetry.divertedFlowM3PerSec === 0 &&
          divertedFlowM3PerSec === expected.diverted && depthReductionMeters === expected.drop &&
          closedDepth === expected.closedDepth && openDepth === expected.openDepth &&
          closedUsd === expected.closedUsd && openUsd === expected.openUsd,
        message: `Diverted ${divertedFlowM3PerSec} m³/s; depth ${closedDepth} → ${openDepth} m ` +
          `(drop ${depthReductionMeters} m); exposure $${closedUsd} → $${openUsd}`
      });
      const flows = [closed.telemetry, open.telemetry];
      results.push({
        name: `Flow conservation at ${q} m³/s`,
        passed: flows.every(t => t.downstreamFlowM3PerSec + t.divertedFlowM3PerSec === q &&
          t.divertedFlowM3PerSec <= q * 0.45),
        message: flows.map(t => `${t.downstreamFlowM3PerSec} + ${t.divertedFlowM3PerSec}`).join(' → ') + ' m³/s'
      });
    } catch (err: unknown) {
      results.push({ name, passed: false, message: err instanceof Error ? err.message : String(err) });
    }
  }

  return results;
}
