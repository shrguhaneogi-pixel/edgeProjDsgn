import { CSSProperties, useState } from 'react';
import { PairwiseComparison } from '../types';
import { DecisionBridge } from './DecisionBridge';
import { DataBadge } from './ui';

interface PairwiseChoiceCardProps {
  comparison: PairwiseComparison;
  selectedProjectId?: string;
  onSelectOption: (projectId: string) => void;
  currentStep: number;
  totalSteps: number;
}

export const PairwiseChoiceCard: React.FC<PairwiseChoiceCardProps> = ({
  comparison,
  selectedProjectId,
  onSelectOption,
  currentStep,
  totalSteps,
}) => {
  const { projectA, projectB, tradeoffRationale } = comparison;
  const [lean, setLean] = useState<'left' | 'right' | 'center'>('center');
  const selectedLean =
    selectedProjectId === projectA.id ? 'left' : selectedProjectId === projectB.id ? 'right' : lean;
  const costDelta = Math.abs(projectA.costUsd - projectB.costUsd);

  const optionStyle = (selected: boolean): CSSProperties => ({
    background: selected ? 'color-mix(in srgb, var(--bb-accent) 28%, var(--bb-paper))' : 'var(--bb-paper)',
    border: `1px solid ${selected ? 'var(--bb-ink)' : 'var(--bb-hairline)'}`,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    textAlign: 'left',
    width: '100%',
    color: 'var(--bb-ink)',
    cursor: 'pointer',
  });

  return (
    <section className="bb-panel bb-panel-elevated" style={{ padding: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <div>
          <p className="bb-tabular" style={{ margin: 0, color: 'var(--bb-secondary)', fontSize: '0.75rem' }}>PAIRWISE PREFERENCE</p>
          <h2 className="bb-display" style={{ margin: 0, fontSize: '1.6rem' }}>Choice {currentStep} of {totalSteps}</h2>
        </div>
        <DataBadge kind="Personal" />
      </div>
      <p style={{ marginTop: 0 }}>{tradeoffRationale}</p>
      <p className="bb-tabular" style={{ color: 'var(--bb-secondary)' }}>
        Trade-off: ${(costDelta / 1_000_000).toFixed(1)}M cost difference · {projectA.category} vs {projectB.category}
      </p>
      <div className="bb-pair-stage">
        <button
          type="button"
          aria-pressed={selectedProjectId === projectA.id}
          onClick={() => onSelectOption(projectA.id)}
          onMouseEnter={() => setLean('left')}
          onFocus={() => setLean('left')}
          onMouseLeave={() => setLean('center')}
          onBlur={() => setLean('center')}
          style={optionStyle(selectedProjectId === projectA.id)}
        >
          <span className="bb-tabular">{projectA.category} · ${(projectA.costUsd / 1_000_000).toFixed(1)}M</span>
          <strong>Option A: {projectA.title}</strong>
          <span>Demo claim: {projectA.impactSummary}</span>
        </button>
        <DecisionBridge lean={selectedLean} progress={currentStep / totalSteps} />
        <button
          type="button"
          aria-pressed={selectedProjectId === projectB.id}
          onClick={() => onSelectOption(projectB.id)}
          onMouseEnter={() => setLean('right')}
          onFocus={() => setLean('right')}
          onMouseLeave={() => setLean('center')}
          onBlur={() => setLean('center')}
          style={optionStyle(selectedProjectId === projectB.id)}
        >
          <span className="bb-tabular">{projectB.category} · ${(projectB.costUsd / 1_000_000).toFixed(1)}M</span>
          <strong>Option B: {projectB.title}</strong>
          <span>Demo claim: {projectB.impactSummary}</span>
        </button>
      </div>
    </section>
  );
};
