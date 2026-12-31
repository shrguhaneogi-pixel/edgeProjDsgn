import { ViewMode } from '../types/stateModel';
import { ComparisonMode, DISTRICT_BUDGET_CAP_USD, FUNDING_SHORTFALL_USD, TOTAL_PROPOSAL_COST_USD } from '../data/projects';
import { Scale, Layers, UserCheck, FileText, FlaskConical } from 'lucide-react';
import { Button, DataBadge, SegmentedControl } from './ui';

interface HeaderProps {
  viewMode: ViewMode;
  canViewSummary: boolean;
  comparisonMode: ComparisonMode;
  onSetViewMode: (mode: ViewMode) => void;
  onOpenTestRunner: () => void;
  onSetComparisonMode: (mode: ComparisonMode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  canViewSummary,
  comparisonMode,
  onSetViewMode,
  onOpenTestRunner,
  onSetComparisonMode,
}) => {
  return (
    <header
      style={{
        background: 'var(--bb-paper)',
        borderBottom: '1px solid var(--bb-hairline)',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ background: 'var(--bb-accent)', padding: '8px', display: 'flex', borderRadius: 4 }}>
          <Scale size={20} color="#111315" aria-hidden="true" />
        </div>
        <div>
          <h1 className="bb-display" style={{ margin: 0, fontSize: '1.6rem', color: 'var(--bb-ink)' }}>
            Barter Bridge
          </h1>
          <span className="bb-tabular" style={{ fontSize: '0.75rem', color: 'var(--bb-secondary)' }}>
            Civic budget prioritization studio
          </span>
        </div>
      </div>

      <div className="bb-tabular" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span>
          ${(DISTRICT_BUDGET_CAP_USD / 1_000_000).toFixed(1)}M CAP / ${(TOTAL_PROPOSAL_COST_USD / 1_000_000).toFixed(1)}M REQUESTED / ${(FUNDING_SHORTFALL_USD / 1_000_000).toFixed(1)}M SHORTFALL
        </span>
        <DataBadge kind="Seeded Demo" />
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
        <Button variant={viewMode === 'RESIDENT_SURVEY' ? 'primary' : 'secondary'} onClick={() => onSetViewMode('RESIDENT_SURVEY')}>
          <Layers size={14} aria-hidden="true" />
          SURVEY FLOW
        </Button>
        <Button
          variant={viewMode === 'PERSONAL_SUMMARY' ? 'primary' : 'secondary'}
          onClick={() => onSetViewMode('PERSONAL_SUMMARY')}
          disabled={!canViewSummary}
        >
          <UserCheck size={14} aria-hidden="true" />
          MY SUMMARY
        </Button>
        <Button variant={viewMode === 'ADMIN_AST' ? 'primary' : 'secondary'} onClick={() => onSetViewMode('ADMIN_AST')}>
          <Scale size={14} aria-hidden="true" />
          ADMIN AST
        </Button>
        <Button variant={viewMode === 'ACCESSIBLE_TREE' ? 'primary' : 'secondary'} onClick={() => onSetViewMode('ACCESSIBLE_TREE')}>
          <FileText size={14} aria-hidden="true" />
          ARIA TREE
        </Button>
        <SegmentedControl
          label="Comparison schedule"
          value={comparisonMode}
          options={[
            { id: 'quick', label: '5-pair' },
            { id: 'full', label: '10-pair' },
          ]}
          onChange={onSetComparisonMode}
        />
        <Button variant="primary" onClick={onOpenTestRunner}>
          <FlaskConical size={14} aria-hidden="true" />
          RUN TESTS
        </Button>
      </div>
    </header>
  );
};
