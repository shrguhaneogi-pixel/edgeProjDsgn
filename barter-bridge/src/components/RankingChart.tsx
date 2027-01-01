import { m } from 'motion/react';
import { DistrictRanking } from '../types';
import { BudgetCutoffResult } from '../engine/budget';
import { DISTRICT_BUDGET_CAP_USD } from '../data/projects';
import { DataBadge, SurfacePanel } from './ui';

interface RankingChartProps {
  rankings: DistrictRanking[];
  budget: BudgetCutoffResult;
  baselineBudget?: BudgetCutoffResult;
}

function millions(usd: number): string {
  return `$${(usd / 1_000_000).toFixed(2)}M`;
}

export const RankingChart: React.FC<RankingChartProps> = ({ rankings, budget, baselineBudget = budget }) => {
  const statusById = Object.fromEntries(budget.rows.map((row) => [row.projectId, row]));
  const ordered = [...rankings].sort((a, b) => a.rankSimulated - b.rankSimulated);
  const unfundedRows = ordered.filter((item) => statusById[item.projectId]?.status !== 'funded');
  const maxScore = Math.max(...ordered.map((row) => row.simulatedScore), 0.01);
  const deferredTitles = unfundedRows.map((item) => item.projectTitle);
  const provenance = rankings[0]?.provenance ?? 'seeded-district';
  const allocationLabel = provenance === 'simulated' ? 'Simulated allocation' : 'Allocated spend';

  const skippedIds = new Set(
    ordered
      .filter((item) => statusById[item.projectId]?.status !== 'funded')
      .map((item) => item.projectId)
  );

  const renderRow = (item: DistrictRanking) => {
    const allocation = statusById[item.projectId];
    const funded = allocation?.status === 'funded';
    const fundedAfterSkip =
      funded &&
      ordered.some(
        (earlier) => earlier.rankSimulated < item.rankSimulated && skippedIds.has(earlier.projectId)
      );
    const reason = funded
      ? fundedAfterSkip
        ? `#${item.rankSimulated} funded after skip: cost fits the remaining budget`
        : null
      : `#${item.rankSimulated} exceeds remaining budget`;
    return (
      <m.div layout key={item.projectId} className="bb-rank-row">
        <span className="bb-tabular">#{item.rankSimulated}</span>
        <div>
          <strong>{item.projectTitle}</strong>
          {reason ? <p className="bb-rank-reason">{reason}</p> : null}
          <div className="bb-rank-bar" aria-hidden="true">
            <span style={{ width: `${(item.simulatedScore / maxScore) * 100}%` }} />
          </div>
        </div>
        <DataBadge kind={funded ? 'Funded' : 'Unfunded'} />
        <span className="bb-tabular">{item.rankDiff > 0 ? `+${item.rankDiff}` : item.rankDiff}</span>
      </m.div>
    );
  };

  return (
    <SurfacePanel variant="elevated" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h3 className="bb-display" style={{ margin: 0, fontSize: '1.4rem' }}>Ranking and $5.0M cutoff</h3>
        <DataBadge kind={provenance === 'simulated' ? 'Simulated' : 'Seeded Demo'} />
      </div>
      <p className="bb-tabular" style={{ color: 'var(--bb-secondary)' }}>
        Provenance: {provenance}. {millions(budget.capUsd)} cap. Proposal total {millions(budget.proposalTotalUsd)}.
        {' '}Baseline allocation {millions(baselineBudget.cumulativeSpendUsd)}.
        {' '}{allocationLabel} {millions(budget.cumulativeSpendUsd)}.
        {' '}Remaining {millions(budget.remainingUsd)}.
        {' '}Shortfall versus proposals {millions(budget.shortfallUsd)}.
      </p>
      <p className="bb-tabular" style={{ color: 'var(--bb-secondary)', fontSize: '0.8rem' }}>
        Deferred proposals: {deferredTitles.length > 0 ? deferredTitles.join('; ') : 'none'}.
      </p>
      {ordered.map((item, index) => {
        const firstUnfundedIndex = ordered.findIndex((row) => statusById[row.projectId]?.status !== 'funded');
        const showCutoff = index === firstUnfundedIndex;
        return (
          <div key={item.projectId}>
            {showCutoff ? (
              <div className="bb-cutoff-line">${(DISTRICT_BUDGET_CAP_USD / 1_000_000).toFixed(1)}M Funding Cutoff Line</div>
            ) : null}
            {renderRow(item)}
          </div>
        );
      })}
    </SurfacePanel>
  );
};
