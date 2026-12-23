import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: { TimeScrubber } } = await runnerImport('./src/components/TimeScrubber.tsx');
const { module: { PayoutStateMachine } } = await runnerImport('./src/components/PayoutStateMachine.tsx');
const { module: { appReducer, initialAppState } } = await runnerImport('./src/state/appReducer.ts');

test('timeline scrubber is labelled and payout actions are native buttons', () => {
  const scrubber = renderToStaticMarkup(createElement(TimeScrubber, {
    currentHour: 24,
    isPlaying: false,
    playbackSpeed: 1,
    onHourChange() {},
    onTogglePlay() {},
    onSpeedChange() {},
  }));
  assert.match(scrubber, /aria-label="Forecast Timeline Scrubber"/);
  const payout = renderToStaticMarkup(createElement(PayoutStateMachine, {
    currentStep: 'IDLE',
    eligible: true,
    payoutAmountUsd: 1500000,
    onExecutePayout() {},
    onReset() {},
  }));
  assert.match(payout, /EXECUTE DEMO PAYOUT/);
  assert.match(payout, /<button/);
});

test('reduced motion can be stored without changing payout eligibility', () => {
  const reduced = appReducer(initialAppState, { type: 'TOGGLE_REDUCED_MOTION' });
  assert.equal(reduced.reducedMotion, true);
  assert.equal(reduced.activeScenarioId, initialAppState.activeScenarioId);
  assert.equal(appReducer(reduced, { type: 'TOGGLE_REDUCED_MOTION' }).reducedMotion, false);
});
