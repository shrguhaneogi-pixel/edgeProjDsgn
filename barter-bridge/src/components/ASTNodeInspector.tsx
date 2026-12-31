import { ASTNode } from '../types';
import { Sliders } from 'lucide-react';
import { Button, Slider, SurfacePanel } from './ui';

interface ASTNodeInspectorProps {
  selectedNode: ASTNode | null;
  categoryWeights: Record<string, number>;
  includePersonalInSimulation: boolean;
  canBlendPersonal: boolean;
  onWeightChange: (category: string, weight: number) => void;
  onResetWeights: () => void;
  onTogglePersonal: (value: boolean) => void;
}

export const ASTNodeInspector: React.FC<ASTNodeInspectorProps> = ({
  selectedNode,
  categoryWeights,
  includePersonalInSimulation,
  canBlendPersonal,
  onWeightChange,
  onResetWeights,
  onTogglePersonal,
}) => {
  return (
    <SurfacePanel
      role="region"
      aria-label="AST node inspector"
      tabIndex={0}
      variant="elevated"
      style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--bb-hairline)', paddingBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sliders size={20} aria-hidden="true" />
          <h3 className="bb-display" style={{ margin: 0, fontSize: '1.25rem', color: 'var(--bb-ink)' }}>
            AST NODE INSPECTOR
          </h3>
        </div>
        <Button variant="secondary" onClick={onResetWeights}>
          RESET WEIGHTS
        </Button>
      </div>

      {/* Selected Node Card */}
      {selectedNode ? (
        <div style={{ background: 'var(--bb-canvas)', border: '1px solid var(--bb-hairline)', padding: '12px', borderRadius: '4px' }}>
          <div className="bb-tabular" style={{ fontSize: '0.7rem', color: 'var(--bb-secondary)' }}>NODE ID: {selectedNode.id}</div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--bb-ink)', margin: '4px 0' }}>
            {selectedNode.label}
          </div>
          <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--bb-secondary)', lineHeight: 1.4 }}>
            {selectedNode.description}
          </p>
          <div className="bb-tabular" style={{ marginTop: '8px', display: 'flex', gap: '12px', fontSize: '0.75rem' }}>
            <span>TYPE: <strong>{selectedNode.type}</strong></span>
            <span>SCORE: <strong>{selectedNode.score}</strong></span>
          </div>
        </div>
      ) : (
        <div style={{ color: 'var(--bb-secondary)', fontSize: '0.85rem', fontStyle: 'italic' }}>
          Click any node on the AST canvas to inspect its evaluation rules.
        </div>
      )}

      {/* Category Weight Controls Sandbox */}
      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', fontFamily: 'Space Grotesk, sans-serif' }}>
        <input
          id="blend-personal-ballot"
          type="checkbox"
          checked={includePersonalInSimulation}
          disabled={!canBlendPersonal}
          onChange={(event) => onTogglePersonal(event.target.checked)}
        />
        Blend my ballot into simulation
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
        <h4 style={{ margin: 0, fontSize: '0.875rem', color: 'var(--bb-ink)' }}>
          POLICY WEIGHT MODELING SANDBOX
        </h4>

        {Object.entries(categoryWeights).map(([cat, weight]) => (
          <Slider
            key={cat}
            id={`weight-${cat}`}
            label={`${cat} WEIGHT`}
            value={weight}
            onChange={(next) => onWeightChange(cat, next)}
          />
        ))}
      </div>
    </SurfacePanel>
  );
};
