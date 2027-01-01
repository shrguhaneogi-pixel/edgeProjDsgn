import React from 'react';
import { DISTRICT_BUDGET_CAP_USD, FUNDING_SHORTFALL_USD, TOTAL_PROPOSAL_COST_USD } from '../data/projects';
import { Button, DataBadge, SegmentedControl, Tooltip } from './ui';

export type StudioMode = 'decide' | 'simulate';

interface HeaderProps {
  mode: StudioMode;
  themeLabel: string;
  onSetMode: (mode: StudioMode) => void;
  onOpenMethodology: () => void;
  onReset: () => void;
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  themeLabel,
  onSetMode,
  onOpenMethodology,
  onReset,
  onToggleTheme,
}) => {
  return (
    <header className="bb-studio-header">
      <div className="bb-brand">
        <div className="bb-brand-mark" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 22 22">
            <path d="M2 16 C6 16, 7 6, 11 6 C15 6, 16 16, 20 16" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M2 16 H20" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </div>
        <div>
          <h1 className="bb-display" style={{ margin: 0, fontSize: '1.7rem' }}>Barter Bridge</h1>
          <p style={{ margin: 0, color: 'var(--bb-secondary)', fontSize: '0.85rem' }}>Civic Budget Prioritization Studio</p>
        </div>
      </div>

      <div className="bb-scarcity bb-tabular">
        <span>${(DISTRICT_BUDGET_CAP_USD / 1_000_000).toFixed(1)}M District Cap</span>
        <span>vs ${(TOTAL_PROPOSAL_COST_USD / 1_000_000).toFixed(1)}M Proposed</span>
        <span>${(FUNDING_SHORTFALL_USD / 1_000_000).toFixed(1)}M Shortfall versus proposals</span>
        <DataBadge kind="Seeded Demo" />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <SegmentedControl
          label="Studio mode"
          value={mode}
          options={[
            { id: 'decide', label: '1. Decide' },
            { id: 'simulate', label: '2. Simulate & Inspect' },
          ]}
          onChange={onSetMode}
        />
        <Button variant="secondary" onClick={onOpenMethodology}>Methodology</Button>
        <Button variant="ghost" onClick={onReset}>Reset</Button>
        <Tooltip content="Standalone theme fallback. Hub pages also write edge-theme.">
          <Button variant="ghost" onClick={onToggleTheme} aria-label={themeLabel}>{themeLabel}</Button>
        </Tooltip>
      </div>
    </header>
  );
};
