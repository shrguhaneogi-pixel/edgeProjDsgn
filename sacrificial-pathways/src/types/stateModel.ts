import { GateStatus, SectorRiskCalculation, TerrainScenario } from './index';

export interface HydraulicTelemetryState {
  dischargeM3PerSec: number;
  divertedFlowM3PerSec: number;
  downstreamFlowM3PerSec: number;
  downstreamDepthMeters: number; // Main channel depth, not sector inundation
  manningVelocityMPerSec: number;
  depthReductionMeters: number; // Positive reduction before applying the channel depth floor
}

export interface AppState {
  activeScenarioId: string;
  gateStatus: GateStatus;
  dischargeM3PerSec: number;
  waterLevelOffsetMeters: number;
  selectedSectorId: string | null;
  isAccessibilityView: boolean;
  isAnimating: boolean;
  telemetry: HydraulicTelemetryState;
  sectorRisks: SectorRiskCalculation[];
  scenarios: TerrainScenario[];
}

export type AppAction =
  | { type: 'SELECT_SCENARIO'; payload: string }
  | { type: 'TOGGLE_SACRIFICIAL_GATE' }
  | { type: 'SET_GATE_STATUS'; payload: GateStatus }
  | { type: 'SET_DISCHARGE_RATE'; payload: number }
  | { type: 'SET_WATER_LEVEL_OFFSET'; payload: number }
  | { type: 'SELECT_SECTOR'; payload: string | null }
  | { type: 'TOGGLE_ACCESSIBILITY_VIEW' }
  | { type: 'TOGGLE_ANIMATION' }
  | { type: 'RESET_SIMULATION' };
