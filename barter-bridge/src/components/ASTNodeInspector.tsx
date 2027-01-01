import { ASTNode } from '../types';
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
      style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
        <h3 className="bb-display" style={{ margin: 0, fontSize: '1.3rem' }}>Node inspector</h3>
        <Button variant="secondary" onClick={onResetWeights}>Reset Weights</Button>
      </div>
      {selectedNode ? (
        <div>
          <p className="bb-tabular" style={{ margin: 0, color: 'var(--bb-secondary)' }}>{selectedNode.type}</p>
          <strong>{selectedNode.label}</strong>
          <p>{selectedNode.description}</p>
          <p className="bb-tabular">Weight {selectedNode.weight.toFixed(2)} · Output {selectedNode.score}</p>
        </div>
      ) : (
        <p>Select a node to inspect its live inputs and output.</p>
      )}
      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          id="blend-personal-ballot"
          type="checkbox"
          checked={includePersonalInSimulation}
          disabled={!canBlendPersonal}
          onChange={(event) => onTogglePersonal(event.target.checked)}
        />
        Blend my ballot into simulation
      </label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
