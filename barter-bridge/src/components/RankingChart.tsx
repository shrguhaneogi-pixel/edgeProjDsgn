import { m } from 'motion/react';
import { DistrictRanking } from '../types';
import { BudgetCutoffResult } from '../engine/budget';
import { DISTRICT_BUDGET_CAP_USD } from '../data/projects';
import { DataBadge, SurfacePanel } from './ui';

interface RankingChartProps {
  rankings: DistrictRanking[];
  budget: BudgetCutoffResult;
}

export const RankingChart: React.FC<RankingChartProps> = ({ rankings, budget }) => {
  const statusById = Object.fromEntries(budget.rows.map((row) => [row.projectId, row]));
  const ordered = [...rankings].sort((a, b) => a.rankSimulated - b.rankSimulated);
  const maxScore = Math.max(...ordered.map((row) => row.simulatedScore), 0.01);
  let cutoffDrawn = false;

  return (
    <SurfacePanel variant="elevated" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <h3 className="bb-display" style={{ margin: 0, fontSize: '1.4rem' }}>Ranking and $5.0M cutoff</h3>
        <DataBadge kind={ordered[0]?.provenance === 'simulated' ? 'Simulated' : 'Seeded Demo'} />
      </div>
      <p className="bb-tabular" style={{ color: 'var(--bb-secondary)' }}>
        Provenance: {rankings[0]?.provenance ?? 'seeded-district'}. Funded spend ${(budget.cumulativeSpendUsd / 1_000_000).toFixed(2)}M.
        Remaining ${(budget.remainingUsd / 1_000_000).toFixed(2)}M. Shortfall ${(budget.shortfallUsd / 1_000_000).toFixed(1)}M.
      </p>
      {ordered.map((item) => {
        const funded = statusById[item.projectId]?.status === 'funded';
        const showCutoff = !funded && !cutoffDrawn;
        if (showCutoff) cutoffDrawn = true;
        return (
          <div key={item.projectId}>
            {showCutoff ? (
              <div className="bb-cutoff-line">${(DISTRICT_BUDGET_CAP_USD / 1_000_000).toFixed(1)}M Funding Cutoff Line</div>
            ) : null}
            <m.div layout className="bb-rank-row">
              <span className="bb-tabular">#{item.rankSimulated}</span>
              <div>
                <strong>{item.projectTitle}</strong>
                <div className="bb-rank-bar" aria-hidden="true">
                  <span style={{ width: `${(item.simulatedScore / maxScore) * 100}%` }} />
                </div>
              </div>
              <DataBadge kind={funded ? 'Funded' : 'Over Cap'} />
              <span className="bb-tabular">{item.rankDiff > 0 ? `+${item.rankDiff}` : item.rankDiff}</span>
            </m.div>
          </div>
        );
      })}
    </SurfacePanel>
  );
};
