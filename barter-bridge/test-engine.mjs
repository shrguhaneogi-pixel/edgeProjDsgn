import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runnerImport } from 'vite';

const { module: data } = await runnerImport('./src/data/projects.ts');
const { module: budget } = await runnerImport('./src/engine/budget.ts');
const { module: ranking } = await runnerImport('./src/engine/ranking.ts');
const { module: simulation } = await runnerImport('./src/engine/simulation.ts');
const { module: ast } = await runnerImport('./src/engine/ast.ts');
const { module: demo } = await runnerImport('./src/data/demoDistrictData.ts');
const { module: reducer } = await runnerImport('./src/state/appReducer.ts');

test('proposal costs total 7.4M against a 5.0M cap and 2.4M shortfall', () => {
  assert.equal(data.proposalCostTotal(), 7_400_000);
  assert.equal(data.DISTRICT_BUDGET_CAP_USD, 5_000_000);
  assert.equal(data.FUNDING_SHORTFALL_USD, 2_400_000);
  assert.equal(data.TOTAL_PROPOSAL_COST_USD, 7_400_000);
});

test('priority-order greedy cutoff funds affordable projects and records skip reasons', () => {
  const ranked = demo.demoRankings.map((row) => ({ projectId: row.projectId, costUsd: row.costUsd }));
  const result = budget.solveBudgetCutoff(ranked);
  assert.equal(result.capUsd, 5_000_000);
  assert.equal(result.shortfallUsd, 2_400_000);
  assert.equal(result.proposalTotalUsd, 7_400_000);
  assert.deepEqual(result.fundedIds, ['proj-safety-1', 'proj-health-4', 'proj-infra-3']);
  assert.deepEqual(result.unfundedIds, ['proj-sust-2', 'proj-edu-5']);
  assert.equal(result.cumulativeSpendUsd, 4_800_000);
  assert.equal(result.remainingUsd, 200_000);
  const solar = result.rows.find((row) => row.projectId === 'proj-sust-2');
  assert.equal(solar.status, 'unfunded');
  assert.match(solar.reason, /exceeds the remaining/);
});

test('quick 5-pair schedule is a connected graph covering all 5 projects', () => {
  const ids = data.projects.map((project) => project.id);
  assert.equal(data.quickComparisons.length, 5);
  assert.equal(ranking.comparisonGraphConnected(ids, data.quickComparisons), true);
  assert.equal(data.fullComparisons.length, 10);
  assert.equal(ranking.comparisonGraphConnected(ids, data.fullComparisons), true);
});

test('regularized Bradley-Terry stays finite for undefeated and winless projects', () => {
  const ids = data.projects.map((project) => project.id);
  const undefeated = ranking.solveBradleyTerry(
    ids,
    ids.slice(1).map((loserId) => ({ winnerId: ids[0], loserId }))
  );
  const winless = ranking.solveBradleyTerry(
    ids,
    ids.slice(0, -1).map((winnerId) => ({ winnerId, loserId: ids[ids.length - 1] }))
  );
  for (const result of [undefeated, winless]) {
    for (const id of ids) {
      assert.equal(Number.isFinite(result.scores[id]), true);
      assert.equal(Number.isNaN(result.scores[id]), false);
    }
    const mean = ids.reduce((sum, id) => sum + result.scores[id], 0) / ids.length;
    assert.ok(Math.abs(mean) < 1e-9);
  }
  assert.equal(undefeated.rows[0].projectId, ids[0]);
  assert.equal(winless.rows[winless.rows.length - 1].projectId, ids[ids.length - 1]);
});

test('ties and incomplete ballots set explicit flags', () => {
  const ids = data.projects.map((project) => project.id);
  const incomplete = ranking.solveBradleyTerry(ids, [{ winnerId: ids[0], loserId: ids[1] }]);
  assert.equal(incomplete.incomplete, true);
  assert.equal(incomplete.rows.find((row) => row.projectId === ids[4]).uncertain, true);
  const completeQuick = ranking.solveBradleyTerry(
    ids,
    data.quickComparisons.map((pair) => ({ winnerId: pair.projectA.id, loserId: pair.projectB.id })),
    [],
    data.BRADLEY_TERRY_LAMBDA,
    data.quickComparisons.length
  );
  assert.equal(completeQuick.incomplete, false);

  const tied = ranking.solveBradleyTerry(
    ids,
    [],
    [{ projectAId: ids[0], projectBId: ids[1] }]
  );
  const a = tied.rows.find((row) => row.projectId === ids[0]);
  const b = tied.rows.find((row) => row.projectId === ids[1]);
  assert.equal(a.tied, true);
  assert.equal(b.tied, true);
  assert.ok(Math.abs(a.score - b.score) < 1e-4);
});

test('category weight changes produce deterministic rank deltas and budget updates', () => {
  const baseline = demo.demoRankings;
  const boosted = {
    ...data.initialCategoryWeights,
    SUSTAINABILITY: 0.6,
    SAFETY: 0.05,
  };
  const simulated = simulation.calculateSimulationDiff(baseline, boosted);
  const sust = simulated.find((row) => row.category === 'SUSTAINABILITY');
  assert.ok(sust.rankDiff > 0);
  const snapshot = simulation.simulateDistrict({
    baselineRankings: baseline,
    categoryWeights: boosted,
    includePersonalInSimulation: false,
    comparisons: data.quickComparisons,
    choices: {},
  });
  assert.equal(snapshot.budget.capUsd, 5_000_000);
  assert.equal(snapshot.provenance, 'simulated');
});

test('personal blend stays off by default and does not rewrite seeded votes', () => {
  let state = reducer.initialAppState;
  assert.equal(state.includePersonalInSimulation, false);
  const originalVotes = state.projects.map((project) => project.votes);
  for (const pair of data.quickComparisons) {
    state = reducer.appReducer(state, {
      type: 'RECORD_CHOICE',
      payload: { stepId: pair.id, selectedProjectId: pair.projectA.id },
    });
  }
  assert.deepEqual(state.projects.map((project) => project.votes), originalVotes);
  assert.deepEqual(state.rankings.map((row) => row.baselineScore), demo.demoRankings.map((row) => row.baselineScore));
  const blended = reducer.appReducer(state, { type: 'SET_INCLUDE_PERSONAL', payload: true });
  assert.equal(blended.includePersonalInSimulation, true);
  assert.notDeepEqual(
    blended.rankings.map((row) => row.simulatedScore),
    state.rankings.map((row) => row.simulatedScore)
  );
  assert.deepEqual(blended.projects.map((project) => project.votes), originalVotes);
});

test('every AST childrenId resolves to a real node', () => {
  assert.equal(ast.astGraphIsIntegral(demo.demoASTNodes), true);
  for (const childId of ast.collectAstChildIds(demo.demoASTNodes)) {
    assert.equal(Boolean(demo.demoASTNodes[childId]), true, `missing AST child ${childId}`);
  }
});

test('AST evaluation includes resolvable project leaves and a budget cutoff node', () => {
  assert.equal(ast.astGraphIsIntegral(demo.demoASTNodes), true);
  for (const project of data.projects) {
    assert.equal(demo.demoASTNodes[project.id].type, 'PROJECT_LEAF');
  }
  assert.equal(demo.demoASTNodes['node-budget-cutoff'].type, 'BUDGET_CUTOFF');
  const safety = demo.demoASTNodes['node-cat-safety'];
  assert.deepEqual(safety.childrenIds, ['proj-safety-1']);
});

test('reset clears survey choices, personal blend, and restores baseline rankings', () => {
  let state = reducer.initialAppState;
  state = reducer.appReducer(state, {
    type: 'RECORD_CHOICE',
    payload: { stepId: 'step-1', selectedProjectId: 'proj-safety-1' },
  });
  state = reducer.appReducer(state, {
    type: 'UPDATE_CATEGORY_WEIGHT',
    payload: { category: 'SAFETY', weight: 0.6 },
  });
  const reset = reducer.appReducer(state, { type: 'RESET_SURVEY' });
  assert.deepEqual(reset.userChoices, {});
  assert.equal(reset.includePersonalInSimulation, false);
  assert.deepEqual(reset.rankings, reducer.initialAppState.rankings);
  assert.equal(reset.viewMode, 'RESIDENT_SURVEY');
});
