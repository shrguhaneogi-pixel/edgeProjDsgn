import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { runnerImport } from 'vite';

const { module: data } = await runnerImport('./src/data/projects.ts');
const { module: breakdown } = await runnerImport('./src/engine/personalCategoryBreakdown.ts');
const { module: { PersonalSummary } } = await runnerImport('./src/components/PersonalSummary.tsx');
const { module: demo } = await runnerImport('./src/data/demoDistrictData.ts');
const { module: ast } = await runnerImport('./src/engine/ast.ts');
const { module: simulation } = await runnerImport('./src/engine/simulation.ts');
const { module: { ASTNodeInspector } } = await runnerImport('./src/components/ASTNodeInspector.tsx');
const { module: reducer } = await runnerImport('./src/state/appReducer.ts');
const { initialCategoryWeights } = reducer;
const { module: { RankingChart } } = await runnerImport('./src/components/RankingChart.tsx');
const { module: { Header } } = await runnerImport('./src/components/Header.tsx');
const { module: { MethodologyDrawer } } = await runnerImport('./src/components/MethodologyDrawer.tsx');
const { module: { ProjectBriefing } } = await runnerImport('./src/components/ProjectBriefing.tsx');
const { module: { PairwiseChoiceCard } } = await runnerImport('./src/components/PairwiseChoiceCard.tsx');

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

function renderInspector(node) {
  return renderToStaticMarkup(createElement(ASTNodeInspector, {
    selectedNode: node,
    categoryWeights: initialCategoryWeights,
    includePersonalInSimulation: false,
    canBlendPersonal: false,
    onWeightChange() {},
    onResetWeights() {},
    onTogglePersonal() {},
  }));
}

test('AST root score is the weighted sum of category scores and excludes the budget cutoff', () => {
  const root = demo.demoASTNodes['node-root'];
  const cutoff = demo.demoASTNodes['node-budget-cutoff'];
  const weightedSum = Number(
    demo.demoRankings
      .reduce((sum, row) => sum + row.simulatedScore * data.initialCategoryWeights[row.category], 0)
      .toFixed(2)
  );
  assert.equal(root.score, 0.52);
  assert.equal(root.score, weightedSum);
  assert.equal(Number(cutoff.score.toFixed(2)), 0.96);
  assert.notEqual(root.score, cutoff.score);
  assert.deepEqual(root.childrenIds, ['node-op-weighted-sum', 'node-budget-cutoff']);
});

test('evaluateAst root and category copy match the live evaluation math', () => {
  const nodes = ast.evaluateAst({
    rankings: demo.demoRankings,
    categoryWeights: data.initialCategoryWeights,
    budget: demo.demoBudget,
    provenanceLabel: 'Baseline uses seeded district votes, not the current resident survey.',
  });
  const root = nodes['node-root'];
  const safety = nodes['node-cat-safety'];
  const cutoff = nodes['node-budget-cutoff'];
  assert.match(root.description, /weighted sum/i);
  assert.match(root.description, /does not enter/i);
  assert.doesNotMatch(root.description, /combines category scores and the budget cutoff/i);
  assert.equal(safety.score, 0.61);
  assert.equal(safety.weight, 0.3);
  assert.match(safety.description, /0\.61/);
  assert.match(safety.description, /0\.30/);
  assert.match(safety.description, /0\.183/);
  assert.match(cutoff.description, /does not enter/i);
  assert.equal(Number((cutoff.score).toFixed(2)), 0.96);
});

test('AST inspector explains the root as a weighted sum and keeps the budget cutoff separate', () => {
  const html = renderInspector(demo.demoASTNodes['node-root']);
  assert.match(html, /weighted sum/i);
  assert.match(html, /does not enter/i);
  assert.doesNotMatch(html, /combines category scores and the budget cutoff/i);
  assert.match(html, /Output 0\.52/);
});

test('AST inspector reports category contribution as score times weight', () => {
  const html = renderInspector(demo.demoASTNodes['node-cat-safety']);
  assert.match(html, /0\.61/);
  assert.match(html, /0\.30/);
  assert.match(html, /0\.183/);
});

test('AST inspector budget cutoff copy stays separate from the 0.52 root score', () => {
  const html = renderInspector(demo.demoASTNodes['node-budget-cutoff']);
  assert.match(html, /does not enter/i);
  assert.match(html, /0\.52/);
  assert.match(html, /Output 0\.96/);
});

test('AST explanations stay aligned after a category weight change', () => {
  const boosted = { ...data.initialCategoryWeights, SUSTAINABILITY: 0.6, SAFETY: 0.05 };
  const simulated = simulation.calculateSimulationDiff(demo.demoRankings, boosted);
  const budget = demo.demoBudget;
  const nodes = ast.evaluateAst({
    rankings: simulated,
    categoryWeights: boosted,
    budget,
    provenanceLabel: 'Simulated ranking uses seeded district votes and current policy weights.',
  });
  const html = renderInspector(nodes['node-root']);
  assert.equal(nodes['node-root'].score, Number(
    simulated.reduce((sum, row) => sum + row.simulatedScore * boosted[row.category], 0).toFixed(2)
  ));
  assert.match(html, /weighted sum/i);
  assert.match(html, new RegExp(`Output ${nodes['node-root'].score}`));
  assert.doesNotMatch(html, /combines category scores and the budget cutoff/i);
});

test('district ranking chart distinguishes cap, proposal total, spend, remaining, and shortfall from engine data', () => {
  const html = renderToStaticMarkup(createElement(RankingChart, {
    rankings: demo.demoRankings,
    budget: demo.demoBudget,
    baselineBudget: demo.demoBudget,
  }));
  assert.match(html, /\$5\.00M cap|\$5\.0M cap/i);
  assert.match(html, /proposal total \$7\.40M|proposal total \$7\.4M/i);
  assert.match(html, /baseline allocation \$4\.80M/i);
  assert.match(html, /allocated spend \$4\.80M/i);
  assert.match(html, /remaining \$0\.20M/i);
  assert.match(html, /shortfall versus (all )?proposals \$2\.40M|shortfall versus (all )?proposals \$2\.4M/i);
  assert.match(html, /deferred/i);
  assert.match(html, /Community Solar Power Microgrid/);
  assert.match(html, /Public Library Digital &amp; Tech Hub|Public Library Digital & Tech Hub/);
  assert.match(html, /Unfunded/);
  assert.doesNotMatch(html, /Over Cap/);
});

test('header shortfall is labelled as the gap versus proposal total, not remaining budget', () => {
  const html = renderToStaticMarkup(createElement(Header, {
    mode: 'decide',
    themeLabel: 'Light theme',
    onSetMode() {},
    onOpenMethodology() {},
    onReset() {},
    onToggleTheme() {},
  }));
  assert.match(html, /\$5\.0M District Cap/);
  assert.match(html, /\$7\.4M Proposed/);
  assert.match(html, /shortfall versus proposals/i);
});

test('methodology explains skip-and-continue allocation from the greedy cutoff', () => {
  const html = renderToStaticMarkup(createElement(MethodologyDrawer, {
    open: true,
    onClose() {},
  }));
  assert.match(html, /skip/i);
  assert.match(html, /later affordable/i);
  assert.doesNotMatch(html, /only while the remaining cap can pay the next cost/i);
});

test('briefing labels illustrative impact copy as demo claims', () => {
  const html = renderToStaticMarkup(createElement(ProjectBriefing, {
    projects: data.projects,
  }));
  assert.match(html, /12,000 homes/);
  assert.match(html, /demo claim/i);
});

test('AST provenance copy stays seeded-district after weights return to baseline', () => {
  let state = reducer.initialAppState;
  state = reducer.appReducer(state, {
    type: 'UPDATE_CATEGORY_WEIGHT',
    payload: { category: 'SUSTAINABILITY', weight: 0.6 },
  });
  assert.equal(state.rankings[0].provenance, 'simulated');
  const restored = reducer.appReducer(state, { type: 'RESET_SIMULATION_WEIGHTS' });
  assert.equal(restored.rankings[0].provenance, 'seeded-district');
  assert.match(restored.astNodes['node-root'].description, /seeded/i);
  assert.doesNotMatch(restored.astNodes['node-root'].description, /Simulated ranking uses seeded/i);
});

test('blended AST leaves report the live blended votes used by the score', () => {
  let state = reducer.initialAppState;
  for (const pair of data.quickComparisons) {
    state = reducer.appReducer(state, {
      type: 'RECORD_CHOICE',
      payload: { stepId: pair.id, selectedProjectId: pair.projectA.id },
    });
  }
  const blended = reducer.appReducer(state, { type: 'SET_INCLUDE_PERSONAL', payload: true });
  const flood = blended.rankings.find((row) => row.projectId === 'proj-safety-1');
  assert.equal(blended.rankings[0].provenance, 'simulated');
  assert.notEqual(flood.votes, 185);
  assert.match(blended.astNodes['proj-safety-1'].description, new RegExp(String(flood.votes)));
  assert.match(blended.astNodes['proj-safety-1'].description, /blended votes/i);
  assert.match(blended.astNodes['proj-safety-1'].description, /185/);
});

test('ranking chart keeps simulated rank order across the funding cutoff', () => {
  const html = renderToStaticMarkup(createElement(RankingChart, {
    rankings: demo.demoRankings,
    budget: demo.demoBudget,
    baselineBudget: demo.demoBudget,
  }));
  const deferredEnd = html.indexOf('</p>', html.indexOf('Deferred proposals'));
  const rows = html.slice(deferredEnd);
  const flood = rows.indexOf('River Basin Flood Barrier');
  const clinic = rows.indexOf('Regional Emergency Medical Clinic');
  const solar = rows.indexOf('Community Solar Power Microgrid');
  const roads = rows.indexOf('Main Street Transit');
  const library = rows.indexOf('Public Library Digital');
  assert.ok(flood < clinic && clinic < solar && solar < roads && roads < library);
});

test('pairwise cards label illustrative impact copy as demo claims', () => {
  const html = renderToStaticMarkup(createElement(PairwiseChoiceCard, {
    comparison: data.quickComparisons[0],
    currentStep: 1,
    totalSteps: 5,
    onSelectOption() {},
  }));
  assert.match(html, /12,000 homes/);
  assert.match(html, /demo claim/i);
});

test('personal summary badges unfunded projects as unfunded rather than over cap', () => {
  const html = renderToStaticMarkup(createElement(PersonalSummary, {
    userChoices: allOptionAChoices(),
    projects: data.projects,
    comparisons: data.quickComparisons,
    onRestartSurvey() {},
    onViewAST() {},
  }));
  assert.match(html, /Unfunded/);
  assert.doesNotMatch(html, /Over Cap/);
});


