import { evaluateAst } from '../engine/ast';
import { solveBudgetCutoff } from '../engine/budget';
import { evaluateDistrictRankings } from '../engine/simulation';
import {
  DISTRICT_BUDGET_CAP_USD,
  fullComparisons,
  initialCategoryWeights,
  projects,
  quickComparisons,
} from './projects';

export {
  DISTRICT_BUDGET_CAP_USD,
  fullComparisons,
  initialCategoryWeights,
  projects as demoProjects,
  quickComparisons as demoComparisons,
};

export const demoRankings = evaluateDistrictRankings(projects, initialCategoryWeights);

export const demoBudget = solveBudgetCutoff(
  demoRankings.map((row) => ({ projectId: row.projectId, costUsd: row.costUsd ?? 0 }))
);

export const demoASTNodes = evaluateAst({
  rankings: demoRankings,
  categoryWeights: initialCategoryWeights,
  budget: demoBudget,
  provenanceLabel: 'Baseline uses seeded district votes, not the current resident survey.',
});
