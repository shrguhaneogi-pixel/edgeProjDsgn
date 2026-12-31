import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: suite } = await runnerImport('./src/utils/astEvaluator.test.ts');
const { module: { appReducer, initialAppState, surveyComplete } } = await runnerImport('./src/state/appReducer.ts');
const { module: { demoComparisons } } = await runnerImport('./src/data/demoDistrictData.ts');
const { module: { PersonalSummary } } = await runnerImport('./src/components/PersonalSummary.tsx');

test('existing ranking checks', () => {
  const { logs, passed, failed } = suite.runTests();
  for (const log of logs) console.log(log);
  assert.ok(passed > 0);
  assert.equal(failed, 0);
});

const summary = { type: 'SET_VIEW_MODE', payload: 'PERSONAL_SUMMARY' };
const choose = (state, stepId, selectedProjectId) =>
  appReducer(state, { type: 'RECORD_CHOICE', payload: { stepId, selectedProjectId } });

test('all five distinct pairs require valid choices, including through direct navigation', () => {
  let state = initialAppState;
  assert.equal(demoComparisons.length, 5);
  assert.equal(choose(state, 'unknown', 'unknown'), state);
  assert.equal(choose(state, 'step-1', 'proj-edu-5'), state);
  for (const [index, pair] of demoComparisons.entries()) {
    assert.equal(appReducer(state, summary), state);
    state = appReducer(state, { type: 'SET_SURVEY_STEP', payload: 5 });
    assert.equal(state.currentSurveyStep, index + 1);
    state = choose(state, pair.id, pair.projectA.id);
    state = choose(state, pair.id, pair.projectB.id);
  }
  assert.equal(surveyComplete(state.userChoices), true);
  assert.equal(appReducer(state, summary).viewMode, 'PERSONAL_SUMMARY');
  assert.deepEqual(state.rankings, initialAppState.rankings);
  const html = renderToStaticMarkup(createElement(PersonalSummary, { ...state, comparisons: state.comparisons }));
  assert.match(html, /choices stay in this browser session/i);
  assert.doesNotMatch(html, /submitted|aggregator/i);
  const reset = appReducer(state, { type: 'RESET_SURVEY' });
  assert.equal(appReducer(reset, summary), reset);
});

test('scores and ranks match the baseline for unchanged, restored and reset weights', () => {
  const update = (state, category, weight) =>
    appReducer(state, { type: 'UPDATE_CATEGORY_WEIGHT', payload: { category, weight } });
  const baseline = initialAppState.rankings;
  assert.deepEqual(baseline.map(row => row.baselineScore), [0.61, 0.54, 0.53, 0.43, 0.33]);
  for (const [category, weight] of Object.entries(initialAppState.categoryWeights)) {
    assert.deepEqual(update(initialAppState, category, weight).rankings, baseline);
    const changed = update(initialAppState, category, 0.60);
    const row = changed.rankings.find(r => r.category === category);
    assert.equal(row.simulatedScore, Math.round((row.votes / 200 + 0.60) * 50) / 100);
    assert.deepEqual(update(changed, category, weight).rankings, baseline);
    assert.deepEqual(appReducer(changed, { type: 'RESET_SIMULATION_WEIGHTS' }).rankings, baseline);
  }
  for (const row of baseline) {
    assert.equal(row.simulatedScore, row.baselineScore);
    assert.equal(row.rankSimulated, row.rankBaseline);
    assert.equal(row.rankDiff, 0);
  }
});
