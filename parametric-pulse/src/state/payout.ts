import type { AppAction, AppState, CoastalAsset, CycloneCheckpoint, ParametricRule, PayoutStepStatus } from '../types';
import { calculateHaversineDistance, interpolateTrackPoint } from '../utils/geo';

export function evaluatePayout(rule: ParametricRule, checkpoint: CycloneCheckpoint, asset: CoastalAsset) {
  const distanceKm = calculateHaversineDistance(checkpoint.lat, checkpoint.lng, asset.lat, asset.lng);
  const assetMatches = asset.id === rule.assetId;
  const windMet = checkpoint.windSpeedKts >= rule.minWindSpeedKts;
  const distanceMet = distanceKm <= rule.maxDistanceKm;
  return { distanceKm, assetMatches, windMet, distanceMet, eligible: assetMatches && windMet && distanceMet };
}

export function selectPayout(state: AppState) {
  const scenario = state.scenarios.find(s => s.id === state.activeScenarioId);
  const asset = scenario?.assets.find(a => a.id === state.selectedAssetId);
  if (!scenario || !asset || !scenario.checkpoints.length) return null;

  const checkpoint = interpolateTrackPoint(scenario.checkpoints, state.currentHourIndex);
  return { scenario, asset, checkpoint, evaluation: evaluatePayout(scenario.rule, checkpoint, asset) };
}

export const nextPayoutStep: Record<PayoutStepStatus, PayoutStepStatus | null> = {
  IDLE: 'EVALUATING',
  EVALUATING: 'TRIGGERED',
  TRIGGERED: 'LIQUIDITY_LOCKED',
  LIQUIDITY_LOCKED: 'PAYOUT_DISPATCHED',
  PAYOUT_DISPATCHED: 'CONFIRMED',
  CONFIRMED: null,
};

// Each committed step owns one timer. React calls the returned cleanup on change or unmount.
export function schedulePayoutStep(step: PayoutStepStatus, runId: number, dispatch: (action: AppAction) => void) {
  const next = nextPayoutStep[step];
  if (step === 'IDLE' || !next) return;
  const timer = setTimeout(() => dispatch({ type: 'SET_PAYOUT_STEP', payload: next, runId }), 800);
  return () => clearTimeout(timer);
}
