import {
  DISTRICT_BUDGET_CAP_USD,
  PERSONAL_PROVENANCE,
  SEEDED_VOTE_SCALE,
  SIMULATED_PROVENANCE,
  initialCategoryWeights,
  projects as defaultProjects,
} from '../data/projects';
import { DistrictProject, DistrictRanking, PairwiseComparison, ProjectCategory } from '../types';
import { solveBudgetCutoff, BudgetCutoffResult } from './budget';
import { normalizeScores, outcomesFromChoices, solveBradleyTerry } from './ranking';

export function projectScore(votes: number, weight = 0.2, voteScale = SEEDED_VOTE_SCALE): number {
  return Math.round((votes / voteScale * 0.5 + weight * 0.5) * 100) / 100;
}

export function evaluateDistrictRankings(
  projectList: DistrictProject[],
  categoryWeights: Record<string, number>
): DistrictRanking[] {
  const scored = projectList.map((project) => ({
    projectId: project.id,
    projectTitle: project.title,
    category: project.category,
    votes: project.votes,
    costUsd: project.costUsd,
    baselineScore: projectScore(project.votes, categoryWeights[project.category]),
    provenance: 'seeded-district' as const,
  }));
  scored.sort((a, b) => b.baselineScore - a.baselineScore || a.projectId.localeCompare(b.projectId));
  return scored.map((item, idx) => ({
    ...item,
    simulatedScore: item.baselineScore,
    rankBaseline: idx + 1,
    rankSimulated: idx + 1,
    rankDiff: 0,
  }));
}

export function weightsMatchBaseline(categoryWeights: Record<string, number>): boolean {
  return (Object.keys(initialCategoryWeights) as Array<keyof typeof initialCategoryWeights>).every(
    (category) => categoryWeights[category] === initialCategoryWeights[category]
  );
}

export function calculateSimulationDiff(
  baselineRankings: DistrictRanking[],
  simulatedCategoryWeights: Record<string, number>,
  voteByProject: Record<string, number> = {},
  provenance: DistrictRanking['provenance'] = SIMULATED_PROVENANCE
): DistrictRanking[] {
  const simulated = baselineRankings.map((row) => ({
    ...row,
    votes: voteByProject[row.projectId] ?? row.votes,
    simulatedScore: projectScore(voteByProject[row.projectId] ?? row.votes, simulatedCategoryWeights[row.category]),
    provenance,
  }));
  const ordered = [...simulated].sort(
    (a, b) => b.simulatedScore - a.simulatedScore || a.projectId.localeCompare(b.projectId)
  );
  ordered.forEach((item, index) => {
    item.rankSimulated = index + 1;
    item.rankDiff = item.rankBaseline - item.rankSimulated;
  });
  return simulated;
}

export function blendPersonalVotes(
  projectList: DistrictProject[],
  comparisons: PairwiseComparison[],
  choices: Record<string, string>
): Record<string, number> {
  const ids = projectList.map((project) => project.id);
  const { outcomes, ties } = outcomesFromChoices(comparisons, choices);
  const ranking = solveBradleyTerry(ids, outcomes, ties);
  const normalized = normalizeScores(ranking.scores, ids);
  const blended: Record<string, number> = {};
  for (const project of projectList) {
    blended[project.id] = 0.5 * project.votes + 0.5 * (normalized[project.id] * SEEDED_VOTE_SCALE);
  }
  return blended;
}

export interface SimulationSnapshot {
  rankings: DistrictRanking[];
  budget: BudgetCutoffResult;
  provenance: typeof SIMULATED_PROVENANCE | 'seeded-district';
  includePersonalInSimulation: boolean;
}

export function simulateDistrict(options: {
  projectList?: DistrictProject[];
  baselineRankings: DistrictRanking[];
  categoryWeights: Record<string, number>;
  includePersonalInSimulation: boolean;
  comparisons: PairwiseComparison[];
  choices: Record<string, string>;
}): SimulationSnapshot {
  const projectList = options.projectList ?? defaultProjects;
  const voteByProject = options.includePersonalInSimulation
    ? blendPersonalVotes(projectList, options.comparisons, options.choices)
    : Object.fromEntries(projectList.map((project) => [project.id, project.votes]));

  const simulated =
    options.includePersonalInSimulation || !weightsMatchBaseline(options.categoryWeights);
  const provenance = simulated ? SIMULATED_PROVENANCE : 'seeded-district';
  const rankings = calculateSimulationDiff(
    options.baselineRankings,
    options.categoryWeights,
    voteByProject,
    provenance
  );
  const rankedCosts = [...rankings]
    .sort((a, b) => a.rankSimulated - b.rankSimulated)
    .map((row) => ({
      projectId: row.projectId,
      costUsd: row.costUsd ?? projectList.find((project) => project.id === row.projectId)?.costUsd ?? 0,
    }));

  return {
    rankings,
    budget: solveBudgetCutoff(rankedCosts, DISTRICT_BUDGET_CAP_USD),
    provenance,
    includePersonalInSimulation: options.includePersonalInSimulation,
  };
}

export function personalProvenance() {
  return PERSONAL_PROVENANCE;
}

export function categoryWeightTotal(weights: Record<ProjectCategory, number> | Record<string, number>): number {
  return Object.values(weights).reduce((sum, value) => sum + value, 0);
}
