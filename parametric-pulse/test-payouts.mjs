import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runnerImport } from 'vite';

const { module: geo } = await runnerImport('./src/utils/geo.test.ts');
const { module: { appReducer, initialAppState } } = await runnerImport('./src/state/appReducer.ts');
const { module: { evaluatePayout, selectPayout, schedulePayoutStep } } = await runnerImport('./src/state/payout.ts');

test('existing geospatial and rule suite', () => {
  const { passed, failed, logs } = geo.runTests();
  for (const log of logs) console.log(log);
  assert.equal(failed, 0);
  assert.ok(passed > 0);
});

function step(state, payload) {
  return appReducer(state, { type: 'SET_PAYOUT_STEP', payload, runId: state.payoutRunId });
}

for (const [name, action, distance, windMet, distanceMet, assetMatches] of [
  ['Scenario A', { type: 'SET_SCENARIO', payload: 'scenario-a-cat2' }, 170.6, false, false, true],
  ['grid inside radius', { type: 'SET_SELECTED_ASSET', payload: 'asset-grid-2' }, 39.7, true, true, false],
  ['hospital', { type: 'SET_SELECTED_ASSET', payload: 'asset-hospital-3' }, 116, true, false, false],
]) {
  test(`${name}: display and reducer reject payout at T+24`, () => {
    const state = appReducer(initialAppState, action);
    assert.deepEqual(selectPayout(state).evaluation, {
      distanceKm: distance, windMet, distanceMet, assetMatches, eligible: false,
    });
    assert.equal(step(state, 'EVALUATING'), state);
    const active = { ...state, payoutStep: 'EVALUATING' };
    assert.equal(step(active, 'TRIGGERED'), active);
  });
}

test('both limits are inclusive and independently required for the named asset', () => {
  const { scenario, asset, checkpoint } = selectPayout(initialAppState);
  const grid = scenario.assets.find(a => a.id === 'asset-grid-2');
  const rule = { ...scenario.rule, assetId: grid.id, maxDistanceKm: 39.7 };
  const atLimit = { ...checkpoint, windSpeedKts: rule.minWindSpeedKts };
  assert.equal(evaluatePayout(rule, atLimit, grid).eligible, true);
  assert.equal(evaluatePayout(rule, { ...atLimit, windSpeedKts: 129 }, grid).eligible, false);
  assert.equal(evaluatePayout({ ...rule, maxDistanceKm: 39.6 }, atLimit, grid).eligible, false);
  assert.equal(evaluatePayout(rule, atLimit, asset).eligible, false);
});

test('Scenario B harbor: no skip, double start, backward step or repeated confirmation', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  assert.equal(selectPayout(initialAppState).evaluation.eligible, true);
  assert.equal(step(initialAppState, 'CONFIRMED'), initialAppState);
  let state = step(initialAppState, 'EVALUATING');
  assert.equal(state.payoutStep, 'EVALUATING');
  for (const expected of ['TRIGGERED', 'LIQUIDITY_LOCKED', 'PAYOUT_DISPATCHED', 'CONFIRMED']) {
    assert.equal(step(state, 'EVALUATING'), state);
    const pending = [];
    schedulePayoutStep(state.payoutStep, state.payoutRunId, action => pending.push(action));
    t.mock.timers.tick(799);
    assert.equal(pending.length, 0);
    t.mock.timers.tick(1);
    assert.equal(pending.length, 1);
    state = appReducer(state, pending[0]);
    assert.equal(state.payoutStep, expected);
  }
  assert.equal(step(state, 'CONFIRMED'), state);
  assert.equal(step(state, 'EVALUATING'), state);
});

for (const [change, restore] of [
  [{ type: 'SET_SCENARIO', payload: 'scenario-a-cat2' }, 'scenario-b-cat4'],
  [{ type: 'SET_SELECTED_ASSET', payload: 'asset-grid-2' }, 'asset-harbor-1'],
  [{ type: 'SET_HOUR_INDEX', payload: 23 }, 24],
  [{ type: 'RESET_PAYOUT' }],
]) {
  test(`${change.type}: queued timer cannot advance a restarted run`, t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const active = step(initialAppState, 'EVALUATING');
    const queued = [];
    schedulePayoutStep(active.payoutStep, active.payoutRunId, action => queued.push(action));
    t.mock.timers.tick(800);
    assert.equal(queued.length, 1);
    let state = appReducer(active, change);
    assert.equal(state.payoutStep, 'IDLE');
    if (restore !== undefined) state = appReducer(state, { type: change.type, payload: restore });
    state = step(state, 'EVALUATING');
    assert.equal(state.payoutStep, 'EVALUATING');
    assert.equal(appReducer(state, queued[0]), state);
    assert.equal(step(state, 'TRIGGERED').payoutStep, 'TRIGGERED');
  });
}

test('effect cleanup on change or unmount cancels the pending timer', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const pending = [];
  const cleanup = schedulePayoutStep('EVALUATING', 0, action => pending.push(action));
  cleanup();
  t.mock.timers.tick(800);
  assert.equal(pending.length, 0);
});
