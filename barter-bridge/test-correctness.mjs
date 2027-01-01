import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: data } = await runnerImport('./src/data/projects.ts');
const { module: breakdown } = await runnerImport('./src/engine/personalCategoryBreakdown.ts');
const { module: { PersonalSummary } } = await runnerImport('./src/components/PersonalSummary.tsx');

function allOptionAChoices() {
  return Object.fromEntries(data.quickComparisons.map((pair) => [pair.id, pair.projectA.id]));
}

test('personal category breakdown is empty when there are no responses', () => {
  const result = breakdown.personalCategoryBreakdown({}, data.quickComparisons, data.projects);
  assert.equal(result.totalSelections, 0);
  assert.deepEqual(result.counts, {
    SAFETY: 0,
    SUSTAINABILITY: 0,
    HEALTH: 0,
    INFRASTRUCTURE: 0,
    EDUCATION: 0,
  });
  assert.equal(result.percentages.SAFETY, 0);
});

test('personal category breakdown counts a partial ballot from resident selections only', () => {
  const result = breakdown.personalCategoryBreakdown(
    { 'step-1': 'proj-safety-1' },
    data.quickComparisons,
    data.projects
  );
  assert.equal(result.totalSelections, 1);
  assert.equal(result.counts.SAFETY, 1);
  assert.equal(result.counts.HEALTH, 0);
  assert.equal(result.percentages.SAFETY, 100);
});

test('personal category breakdown records uneven wins on a complete all-A quick pass', () => {
  const result = breakdown.personalCategoryBreakdown(allOptionAChoices(), data.quickComparisons, data.projects);
  assert.equal(result.totalSelections, 5);
  assert.deepEqual(result.counts, {
    SAFETY: 1,
    SUSTAINABILITY: 1,
    HEALTH: 0,
    INFRASTRUCTURE: 2,
    EDUCATION: 1,
  });
  assert.equal(result.counts.HEALTH, 0);
  assert.notDeepEqual(result.counts, {
    SAFETY: 1,
    SUSTAINABILITY: 1,
    HEALTH: 1,
    INFRASTRUCTURE: 1,
    EDUCATION: 1,
  });
  assert.equal(result.percentages.INFRASTRUCTURE, 40);
  assert.equal(result.percentages.HEALTH, 0);
});

test('personal category breakdown updates when a resident edits a choice', () => {
  const original = allOptionAChoices();
  const edited = { ...original, 'step-1': 'proj-sust-2' };
  const result = breakdown.personalCategoryBreakdown(edited, data.quickComparisons, data.projects);
  assert.equal(result.counts.SAFETY, 0);
  assert.equal(result.counts.SUSTAINABILITY, 2);
  assert.equal(result.totalSelections, 5);
});

test('personal category breakdown returns to zero after reset', () => {
  const completed = breakdown.personalCategoryBreakdown(allOptionAChoices(), data.quickComparisons, data.projects);
  assert.equal(completed.totalSelections, 5);
  const reset = breakdown.personalCategoryBreakdown({}, data.quickComparisons, data.projects);
  assert.equal(reset.totalSelections, 0);
  assert.equal(reset.counts.INFRASTRUCTURE, 0);
});

test('personal category breakdown ignores ties and unanswered pairs', () => {
  const result = breakdown.personalCategoryBreakdown(
    { 'step-1': 'tie', 'step-2': 'proj-infra-3' },
    data.quickComparisons,
    data.projects
  );
  assert.equal(result.totalSelections, 1);
  assert.equal(result.counts.SAFETY, 0);
  assert.equal(result.counts.SUSTAINABILITY, 0);
  assert.equal(result.counts.INFRASTRUCTURE, 1);
});

test('PersonalSummary renders resident selection counts rather than catalog counts', () => {
  const html = renderToStaticMarkup(createElement(PersonalSummary, {
    userChoices: allOptionAChoices(),
    projects: data.projects,
    comparisons: data.quickComparisons,
    onRestartSurvey() {},
    onViewAST() {},
  }));
  assert.match(html, /INFRASTRUCTURE 2/);
  assert.match(html, /HEALTH 0/);
  assert.doesNotMatch(html, /HEALTH 1/);
  assert.match(html, /40%/);
  assert.match(html, /personal/i);
});
