import { DISTRICT_BUDGET_CAP_USD, FUNDING_SHORTFALL_USD, TOTAL_PROPOSAL_COST_USD } from '../data/projects';

export type FundingStatus = 'funded' | 'unfunded';

export interface RankedCostItem {
  projectId: string;
  costUsd: number;
}

export interface BudgetAllocationRow {
  projectId: string;
  costUsd: number;
  rank: number;
  status: FundingStatus;
  cumulativeSpendUsd: number;
  remainingAfterUsd: number;
  reason: string;
}

export interface BudgetCutoffResult {
  capUsd: number;
  proposalTotalUsd: number;
  shortfallUsd: number;
  fundedIds: string[];
  unfundedIds: string[];
  cumulativeSpendUsd: number;
  remainingUsd: number;
  rows: BudgetAllocationRow[];
}

export function solveBudgetCutoff(
  ranked: RankedCostItem[],
  capUsd: number = DISTRICT_BUDGET_CAP_USD,
  proposalTotalUsd: number = TOTAL_PROPOSAL_COST_USD
): BudgetCutoffResult {
  let remaining = capUsd;
  let cumulativeSpendUsd = 0;
  const rows: BudgetAllocationRow[] = [];
  const fundedIds: string[] = [];
  const unfundedIds: string[] = [];

  ranked.forEach((item, index) => {
    const rank = index + 1;
    if (item.costUsd <= remaining) {
      remaining -= item.costUsd;
      cumulativeSpendUsd += item.costUsd;
      fundedIds.push(item.projectId);
      rows.push({
        projectId: item.projectId,
        costUsd: item.costUsd,
        rank,
        status: 'funded',
        cumulativeSpendUsd,
        remainingAfterUsd: remaining,
        reason: `Funded in priority order: rank ${rank} fits in the remaining $${remaining + item.costUsd} of the $${capUsd} cap.`,
      });
      return;
    }

    unfundedIds.push(item.projectId);
    rows.push({
      projectId: item.projectId,
      costUsd: item.costUsd,
      rank,
      status: 'unfunded',
      cumulativeSpendUsd,
      remainingAfterUsd: remaining,
      reason: `Unfunded: rank ${rank} costs $${item.costUsd}, which exceeds the remaining $${remaining} under the $${capUsd} cap.`,
    });
  });

  return {
    capUsd,
    proposalTotalUsd,
    shortfallUsd: Math.max(0, proposalTotalUsd - capUsd),
    fundedIds,
    unfundedIds,
    cumulativeSpendUsd,
    remainingUsd: remaining,
    rows,
  };
}

export function defaultShortfallUsd(): number {
  return FUNDING_SHORTFALL_USD;
}
