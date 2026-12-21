import { GateStatus, SectorAsset, TerrainScenario } from '../types';
import { recalculateHydraulicTelemetry, totalExposureUsd } from '../utils/flowCalculator';

export const INITIAL_SECTOR_ASSETS: SectorAsset[] = [
  {
    id: 'downtown-core',
    name: 'Downtown Commercial Core',
    category: 'COMMERCIAL',
    assetValueUsd: 240_000_000,
    elevationMeters: 8.5,
    population: 18_500,
    inundationRiskThresholdMeters: 0.8,
    description: 'High-density commercial center, financial institutions, and central transit hub.'
  },
  {
    id: 'industrial-park',
    name: 'Waterfront Industrial Park',
    category: 'INDUSTRIAL',
    assetValueUsd: 110_000_000,
    elevationMeters: 7.8,
    population: 4_200,
    inundationRiskThresholdMeters: 1.0,
    description: 'Manufacturing facilities, logistics warehousing, and water processing station.'
  },
  {
    id: 'residential-hills',
    name: 'North Heights Residential',
    category: 'RESIDENTIAL',
    assetValueUsd: 180_000_000,
    elevationMeters: 14.2,
    population: 26_000,
    inundationRiskThresholdMeters: 2.0,
    description: 'Elevated urban residential district above main river valley overflow line.'
  },
  {
    id: 'agricultural-zone',
    name: 'Valley Sacrificial Retention Basin',
    category: 'AGRICULTURAL',
    assetValueUsd: 15_000_000,
    elevationMeters: 7.0,
    population: 350,
    inundationRiskThresholdMeters: 0.5,
    description: 'Designated low-density sacrificial flood plain & agricultural bypass channel.'
  }
];

function createScenario(
  id: string,
  name: string,
  peakDischargeM3PerSec: number,
  sacrificialGateDefault: GateStatus
): TerrainScenario {
  const { telemetry, sectorRisks } = recalculateHydraulicTelemetry(
    peakDischargeM3PerSec, sacrificialGateDefault, 0, INITIAL_SECTOR_ASSETS
  );
  const { divertedFlowM3PerSec, downstreamDepthMeters } = telemetry;
  return {
    id,
    name,
    peakDischargeM3PerSec,
    sacrificialGateDefault,
    description: `${peakDischargeM3PerSec} m³/s, gate ${sacrificialGateDefault}. At zero offset: ` +
      `${divertedFlowM3PerSec} m³/s diverted, ${downstreamDepthMeters.toFixed(2)} m channel depth.`,
    expectedDownstreamDepthMeters: downstreamDepthMeters,
    impactSummary: `Illustrative exposure at zero offset: $${(totalExposureUsd(sectorRisks) / 1e6).toFixed(2)}M.`
  };
}

export const DEMO_SCENARIOS: TerrainScenario[] = [
  createScenario('scenario-baseline', 'Scenario A: Baseline Overtopping', 1600, 'CLOSED'),
  createScenario('scenario-bypass-active', 'Scenario B: Sacrificial Channel Active', 1600, 'OPEN'),
  createScenario('scenario-extreme-surge', 'Scenario C: Extreme Flash Surge', 2400, 'OPEN')
];
