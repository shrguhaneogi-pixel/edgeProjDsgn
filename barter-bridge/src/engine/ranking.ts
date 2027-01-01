import { BRADLEY_TERRY_LAMBDA } from '../data/projects';
import { PairwiseComparison } from '../types';

export interface PairwiseOutcome {
  winnerId: string;
  loserId: string;
}

export interface TieOutcome {
  projectAId: string;
  projectBId: string;
}

export interface RankingRow {
  projectId: string;
  score: number;
  rank: number;
  wins: number;
  losses: number;
  ties: number;
  comparisons: number;
  tied: boolean;
  uncertain: boolean;
}

export interface BradleyTerryResult {
  scores: Record<string, number>;
  rows: RankingRow[];
  incomplete: boolean;
  observedComparisons: number;
  expectedComparisons: number;
}

const ITERATIONS = 400;
const LEARNING_RATE = 0.25;
const TIE_EPSILON = 1e-6;

export function sigmoid(value: number): number {
  if (value >= 0) {
    const exp = Math.exp(-value);
    return 1 / (1 + exp);
  }
  const exp = Math.exp(value);
  return exp / (1 + exp);
}

function meanCenter(scores: Record<string, number>, ids: string[]): void {
  const mean = ids.reduce((sum, id) => sum + scores[id], 0) / ids.length;
  for (const id of ids) scores[id] -= mean;
}

export function comparisonGraphConnected(projectIds: string[], comparisons: PairwiseComparison[]): boolean {
  if (projectIds.length === 0) return true;
  const adjacency = new Map<string, Set<string>>();
  for (const id of projectIds) adjacency.set(id, new Set());
  for (const comparison of comparisons) {
    adjacency.get(comparison.projectA.id)?.add(comparison.projectB.id);
    adjacency.get(comparison.projectB.id)?.add(comparison.projectA.id);
  }
  const seen = new Set<string>();
  const stack = [projectIds[0]];
  while (stack.length > 0) {
    const current = stack.pop() as string;
    if (seen.has(current)) continue;
    seen.add(current);
    for (const next of adjacency.get(current) ?? []) stack.push(next);
  }
  return projectIds.every((id) => seen.has(id));
}

export function outcomesFromChoices(
  comparisons: PairwiseComparison[],
  choices: Record<string, string>
): { outcomes: PairwiseOutcome[]; ties: TieOutcome[]; answered: number } {
  const outcomes: PairwiseOutcome[] = [];
  const ties: TieOutcome[] = [];
  let answered = 0;

  for (const comparison of comparisons) {
    const selected = choices[comparison.id];
    if (!selected) continue;
    answered += 1;
    if (selected === 'tie') {
      ties.push({ projectAId: comparison.projectA.id, projectBId: comparison.projectB.id });
      continue;
    }
    if (selected === comparison.projectA.id) {
      outcomes.push({ winnerId: comparison.projectA.id, loserId: comparison.projectB.id });
    } else if (selected === comparison.projectB.id) {
      outcomes.push({ winnerId: comparison.projectB.id, loserId: comparison.projectA.id });
    }
  }

  return { outcomes, ties, answered };
}

export function solveBradleyTerry(
  projectIds: string[],
  outcomes: PairwiseOutcome[],
  ties: TieOutcome[] = [],
  lambda: number = BRADLEY_TERRY_LAMBDA,
  expectedComparisons: number = (projectIds.length * (projectIds.length - 1)) / 2
): BradleyTerryResult {
  const ids = [...projectIds];
  const scores: Record<string, number> = {};
  for (const id of ids) scores[id] = 0;

  const matches: Array<{ a: string; b: string; aWins: number }> = [];
  for (const outcome of outcomes) {
    matches.push({ a: outcome.winnerId, b: outcome.loserId, aWins: 1 });
  }
  for (const tie of ties) {
    matches.push({ a: tie.projectAId, b: tie.projectBId, aWins: 0.5 });
  }

  for (let step = 0; step < ITERATIONS; step += 1) {
    const gradient: Record<string, number> = {};
    for (const id of ids) gradient[id] = 2 * lambda * scores[id];

    for (const match of matches) {
      if (!(match.a in scores) || !(match.b in scores)) continue;
      const p = sigmoid(scores[match.a] - scores[match.b]);
      const error = p - match.aWins;
      gradient[match.a] += error;
      gradient[match.b] -= error;
    }

    for (const id of ids) {
      scores[id] -= LEARNING_RATE * gradient[id];
      if (!Number.isFinite(scores[id])) scores[id] = 0;
    }
    meanCenter(scores, ids);
  }

  const stats: Record<string, { wins: number; losses: number; ties: number; comparisons: number }> = {};
  for (const id of ids) stats[id] = { wins: 0, losses: 0, ties: 0, comparisons: 0 };
  for (const outcome of outcomes) {
    if (stats[outcome.winnerId]) {
      stats[outcome.winnerId].wins += 1;
      stats[outcome.winnerId].comparisons += 1;
    }
    if (stats[outcome.loserId]) {
      stats[outcome.loserId].losses += 1;
      stats[outcome.loserId].comparisons += 1;
    }
  }
  for (const tie of ties) {
    if (stats[tie.projectAId]) {
      stats[tie.projectAId].ties += 1;
      stats[tie.projectAId].comparisons += 1;
    }
    if (stats[tie.projectBId]) {
      stats[tie.projectBId].ties += 1;
      stats[tie.projectBId].comparisons += 1;
    }
  }

  const ordered = [...ids].sort((left, right) => {
    const delta = scores[right] - scores[left];
    if (Math.abs(delta) > TIE_EPSILON) return delta;
    return left.localeCompare(right);
  });

  const rows: RankingRow[] = ordered.map((projectId, index) => {
    const tied = ordered.some(
      (otherId) => otherId !== projectId && Math.abs(scores[otherId] - scores[projectId]) <= 1e-4
    );
    return {
      projectId,
      score: scores[projectId],
      rank: index + 1,
      wins: stats[projectId].wins,
      losses: stats[projectId].losses,
      ties: stats[projectId].ties,
      comparisons: stats[projectId].comparisons,
      tied,
      uncertain: stats[projectId].comparisons === 0,
    };
  });

  return {
    scores,
    rows,
    incomplete: matches.length < expectedComparisons,
    observedComparisons: matches.length,
    expectedComparisons,
  };
}

export function normalizeScores(scores: Record<string, number>, projectIds: string[]): Record<string, number> {
  const values = projectIds.map((id) => scores[id] ?? 0);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const normalized: Record<string, number> = {};
  for (const id of projectIds) {
    normalized[id] = span === 0 ? 0.5 : ((scores[id] ?? 0) - min) / span;
  }
  return normalized;
}
