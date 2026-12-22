// AST & Preference Ranking Math Evaluator for The Barter Bridge

import { DistrictProject, DistrictRanking } from '../types';

function projectScore(votes: number, weight = 0.20): number {
  return Math.round((votes / 200 * 0.5 + weight * 0.5) * 100) / 100;
}

/**
 * Recalculates district rankings based on category weight overrides.
 */
export function evaluateDistrictRankings(
  projects: DistrictProject[],
  categoryWeights: Record<string, number>
): DistrictRanking[] {
  const scored = projects.map((p) => ({
    projectId: p.id,
    projectTitle: p.title,
    category: p.category,
    votes: p.votes,
    baselineScore: projectScore(p.votes, categoryWeights[p.category]),
  }));
  scored.sort((a, b) => b.baselineScore - a.baselineScore);
  return scored.map((item, idx) => ({
    ...item,
    simulatedScore: item.baselineScore,
    rankBaseline: idx + 1,
    rankSimulated: idx + 1,
    rankDiff: 0,
  }));
}

/**
 * Recalculates simulation ranking diffs when category weights are modified.
 */
export function calculateSimulationDiff(
  baselineRankings: DistrictRanking[],
  simulatedCategoryWeights: Record<string, number>
): DistrictRanking[] {
  const simulated = baselineRankings.map((r) => ({
    ...r,
    simulatedScore: projectScore(r.votes, simulatedCategoryWeights[r.category]),
  }));
  // Rank a sorted copy so the chart keeps its baseline row order.
  const ordered = [...simulated].sort((a, b) => b.simulatedScore - a.simulatedScore);
  ordered.forEach((item, index) => {
    item.rankSimulated = index + 1;
    item.rankDiff = item.rankBaseline - item.rankSimulated;
  });
  return simulated;
}
