import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runnerImport } from 'vite';

const { module: suite } = await runnerImport('./src/utils/diagnosticEvaluator.test.ts');
const { module: { appReducer, createInitialState } } = await runnerImport('./src/state/appReducer.ts');
const { module: { evaluateCropSample, canSettleClaim } } = await runnerImport('./src/utils/diagnosticEvaluator.ts');

const existing = suite.runDiagnosticTestSuite();
assert.ok(existing.length > 0, 'Expected diagnostic tests');
for (const { name, passed, actual, expected } of existing) {
  test(name, () => assert.equal(passed, true, `Expected ${expected}; actual ${actual}`));
}

const protectedSteps = ['ADJUDICATION_PENDING', 'SUBSIDY_DISPATCHED', 'SETTLED'];
const advance = { type: 'ADVANCE_CLAIM_STATUS' };

function assertBlocked(state) {
  assert.equal(canSettleClaim(state.assessment), false);
  let prior = state;
  for (const payload of protectedSteps) {
    assert.equal(appReducer(state, { type: 'SET_CLAIM_STATUS', payload }), state);
    assert.equal(appReducer(prior, advance), prior);
    // Check the next destination even if an earlier status was restored externally.
    prior = { ...state, claimStatus: payload };
  }
}

test('soy blocks advancement and direct adjudication, dispatch and settlement', () => {
  const soy = createInitialState('sample-soy-healthy');
  assert.equal(soy.assessment.isThresholdMet, false);
  assert.equal(soy.assessment.eligibleSubsidyUsd, 0);
  assertBlocked(soy);
  const draft = appReducer(soy, { type: 'SET_CLAIM_STATUS', payload: 'DRAFT' });
  assert.equal(draft.claimStatus, 'DRAFT');
  assert.equal(appReducer(draft, advance).claimStatus, 'INTAKE_SUBMITTED');
});

test('exactly 15% damage meets the threshold but zero payout cannot advance', () => {
  const state = createInitialState();
  const sample = state.samples.find(s => s.id === state.activeSampleId);
  const assessment = evaluateCropSample({ ...sample, damageSeverityPercent: 15 });
  assert.equal(assessment.isThresholdMet, true);
  assert.equal(assessment.eligibleSubsidyUsd, 0);
  assertBlocked({ ...state, assessment });
});

test('positive payout alone and negative payout with threshold met are insufficient', () => {
  const state = createInitialState();
  assert.ok(state.assessment.eligibleSubsidyUsd > 0);
  assertBlocked({ ...state, assessment: { ...state.assessment, isThresholdMet: false } });
  assertBlocked({ ...state, assessment: { ...state.assessment, eligibleSubsidyUsd: -1 } });
});

for (const [sample, amount] of [['sample-maize-blight', 2300], ['sample-wheat-rust', 7050]]) {
  test(`${sample} can complete a simulated settlement; selecting soy resets and blocks it`, () => {
    let state = createInitialState(sample);
    assert.equal(state.assessment.eligibleSubsidyUsd, amount);
    assert.equal(canSettleClaim(state.assessment), true);
    for (const payload of protectedSteps) {
      assert.equal(appReducer(state, { type: 'SET_CLAIM_STATUS', payload }).claimStatus, payload);
      state = appReducer(state, advance);
      assert.equal(state.claimStatus, payload);
    }
    const soy = appReducer(state, { type: 'SELECT_SAMPLE', payload: 'sample-soy-healthy' });
    assert.equal(soy.claimStatus, 'DIAGNOSTIC_EVALUATED');
    assertBlocked(soy);
  });
}
