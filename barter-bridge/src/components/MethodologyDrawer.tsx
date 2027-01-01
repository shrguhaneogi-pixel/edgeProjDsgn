import { useState } from 'react';
import { BRADLEY_TERRY_LAMBDA, DISTRICT_BUDGET_CAP_USD, FUNDING_SHORTFALL_USD, TOTAL_PROPOSAL_COST_USD } from '../data/projects';
import { runTests } from '../utils/astEvaluator.test';
import { Button, DataBadge, Drawer, SegmentedControl } from './ui';

interface MethodologyDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MethodologyDrawer({ open, onClose }: MethodologyDrawerProps) {
  const [tab, setTab] = useState<'method' | 'tests'>('method');
  const [results, setResults] = useState<{ passed: number; failed: number; logs: string[] } | null>(null);

  return (
    <Drawer open={open} title="Methodology" onClose={onClose}>
      <SegmentedControl
        label="Methodology sections"
        value={tab}
        options={[
          { id: 'method', label: 'Method' },
          { id: 'tests', label: 'Test runner' },
        ]}
        onChange={setTab}
      />
      {tab === 'method' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
          <DataBadge kind="Seeded Demo" />
          <p>
            The district cap is ${(DISTRICT_BUDGET_CAP_USD / 1_000_000).toFixed(1)}M. The five proposals request $
            {(TOTAL_PROPOSAL_COST_USD / 1_000_000).toFixed(1)}M, leaving a ${(FUNDING_SHORTFALL_USD / 1_000_000).toFixed(1)}M shortfall versus proposals.
            Projects are considered in rank order. If the next proposal exceeds the remaining cap, it is skipped and later affordable proposals may still be funded.
          </p>
          <p>
            Personal ranking uses a regularized Bradley-Terry model: P(i beats j) = sigmoid(s_i - s_j). Scores minimize
            negative log-likelihood plus {BRADLEY_TERRY_LAMBDA} times the sum of squared scores, then mean-center at 0.
          </p>
          <p>
            Seeded district votes never change. Simulated policy weights recalculate district scores. The resident ballot
            enters that simulation only when “Blend my ballot into simulation” is on.
          </p>
          <p>
            Limits: this is a client-session demo with a seeded dataset, five proposals, and no live municipal feed.
            Reloading the page clears personal choices.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
          <Button variant="primary" onClick={() => setResults(runTests())}>Run in-app checks</Button>
          {results ? (
            <div className="bb-tabular" style={{ fontSize: '0.8rem' }}>
              <p>{results.passed} passed · {results.failed} failed</p>
              {results.logs.map((log) => <div key={log}>{log}</div>)}
            </div>
          ) : null}
        </div>
      )}
    </Drawer>
  );
}
