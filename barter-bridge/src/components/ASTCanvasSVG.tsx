import { useMemo, useState } from 'react';
import { ASTNode } from '../types';
import { Button } from './ui';

interface ASTCanvasSVGProps {
  nodes: Record<string, ASTNode>;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

const NODE_ORDER = [
  'node-root',
  'node-op-weighted-sum',
  'node-budget-cutoff',
  'node-cat-safety',
  'node-cat-sust',
  'node-cat-health',
  'node-cat-infra',
  'node-cat-edu',
  'proj-safety-1',
  'proj-sust-2',
  'proj-health-4',
  'proj-infra-3',
  'proj-edu-5',
];

const CANVAS_LABELS: Record<string, string> = {
  'proj-safety-1': 'Flood Barrier',
  'proj-sust-2': 'Solar Microgrid',
  'proj-infra-3': 'Road Resurfacing',
  'proj-health-4': 'Medical Clinic',
  'proj-edu-5': 'Library Tech Hub',
};

const NODE_FILL: Record<string, string> = {
  ROOT: 'var(--bb-ink)',
  OPERATOR: 'var(--bb-secondary)',
  CATEGORY: 'var(--bb-paper)',
  PROJECT_LEAF: 'var(--bb-canvas)',
  BUDGET_CUTOFF: 'var(--bb-accent)',
};

export const ASTCanvasSVG: React.FC<ASTCanvasSVGProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const nodeLayouts: Record<string, { x: number; y: number; width: number; height: number }> = {
    'node-root': { x: 400, y: 42, width: 260, height: 44 },
    'node-op-weighted-sum': { x: 280, y: 130, width: 220, height: 40 },
    'node-budget-cutoff': { x: 560, y: 130, width: 180, height: 40 },
    'node-cat-safety': { x: 90, y: 250, width: 120, height: 46 },
    'node-cat-sust': { x: 230, y: 250, width: 140, height: 46 },
    'node-cat-health': { x: 380, y: 250, width: 120, height: 46 },
    'node-cat-infra': { x: 530, y: 250, width: 140, height: 46 },
    'node-cat-edu': { x: 690, y: 250, width: 120, height: 46 },
    'proj-safety-1': { x: 90, y: 370, width: 120, height: 42 },
    'proj-sust-2': { x: 230, y: 370, width: 130, height: 42 },
    'proj-health-4': { x: 380, y: 370, width: 120, height: 42 },
    'proj-infra-3': { x: 530, y: 370, width: 130, height: 42 },
    'proj-edu-5': { x: 690, y: 370, width: 120, height: 42 },
  };

  const edges = [
    { from: 'node-root', to: 'node-op-weighted-sum' },
    { from: 'node-root', to: 'node-budget-cutoff' },
    { from: 'node-op-weighted-sum', to: 'node-cat-safety' },
    { from: 'node-op-weighted-sum', to: 'node-cat-sust' },
    { from: 'node-op-weighted-sum', to: 'node-cat-health' },
    { from: 'node-op-weighted-sum', to: 'node-cat-infra' },
    { from: 'node-op-weighted-sum', to: 'node-cat-edu' },
    { from: 'node-cat-safety', to: 'proj-safety-1' },
    { from: 'node-cat-sust', to: 'proj-sust-2' },
    { from: 'node-cat-health', to: 'proj-health-4' },
    { from: 'node-cat-infra', to: 'proj-infra-3' },
    { from: 'node-cat-edu', to: 'proj-edu-5' },
  ];

  const focusableIds = useMemo(() => NODE_ORDER.filter((id) => nodes[id]), [nodes]);
  const activeId = hoveredId ?? selectedNodeId;

  const moveSelection = (direction: number) => {
    const currentIndex = Math.max(0, focusableIds.indexOf(selectedNodeId ?? focusableIds[0]));
    const next = focusableIds[(currentIndex + direction + focusableIds.length) % focusableIds.length];
    onSelectNode(next);
  };

  return (
    <div>
      <div className="bb-ast-toolbar">
        <Button variant="secondary" onClick={() => setZoom((value) => Math.min(1.8, value + 0.1))}>Zoom in</Button>
        <Button variant="secondary" onClick={() => setZoom((value) => Math.max(0.6, value - 0.1))}>Zoom out</Button>
        <Button variant="secondary" onClick={() => setPan((value) => ({ ...value, x: value.x - 24 }))}>Pan left</Button>
        <Button variant="secondary" onClick={() => setPan((value) => ({ ...value, x: value.x + 24 }))}>Pan right</Button>
        <Button variant="ghost" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}>Reset View</Button>
      </div>
      <div className="bb-ast-shell">
        <svg
          width="100%"
          height="420"
          viewBox="0 0 800 480"
          role="group"
          aria-label="District decision tree. Use arrow keys to move between nodes."
          style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'center center' }}
        >
          {edges.map((edge) => {
            const fromPos = nodeLayouts[edge.from];
            const toPos = nodeLayouts[edge.to];
            if (!fromPos || !toPos) return null;
            const active = activeId === edge.from || activeId === edge.to;
            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={fromPos.x}
                y1={fromPos.y + fromPos.height / 2}
                x2={toPos.x}
                y2={toPos.y - toPos.height / 2}
                stroke={active ? 'var(--bb-accent-ink)' : 'var(--bb-hairline)'}
                strokeWidth={active ? 3 : 1.5}
              />
            );
          })}
          {focusableIds.map((nodeId) => {
            const pos = nodeLayouts[nodeId];
            const nodeData = nodes[nodeId];
            const isSelected = selectedNodeId === nodeId;
            const label = CANVAS_LABELS[nodeId] ?? nodeData?.label ?? nodeId;
            const fill = NODE_FILL[nodeData?.type ?? ''] ?? 'var(--bb-paper)';
            const textFill = nodeData?.type === 'ROOT' || nodeData?.type === 'OPERATOR' ? 'var(--bb-canvas)' : 'var(--bb-ink)';
            return (
              <g
                key={nodeId}
                role="button"
                tabIndex={isSelected || (!selectedNodeId && nodeId === focusableIds[0]) ? 0 : -1}
                aria-label={`${nodeData?.type ?? 'NODE'}: ${label}`}
                aria-pressed={isSelected}
                onClick={() => onSelectNode(nodeId)}
                onMouseEnter={() => setHoveredId(nodeId)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => onSelectNode(nodeId)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectNode(nodeId);
                  }
                  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                    event.preventDefault();
                    moveSelection(1);
                  }
                  if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                    event.preventDefault();
                    moveSelection(-1);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={pos.x - pos.width / 2}
                  y={pos.y - pos.height / 2}
                  width={pos.width}
                  height={pos.height}
                  rx={4}
                  fill={isSelected ? 'var(--bb-accent)' : fill}
                  stroke={isSelected ? 'var(--bb-ink)' : 'var(--bb-hairline)'}
                  strokeWidth={isSelected ? 3 : 1.5}
                />
                <text
                  x={pos.x}
                  y={pos.y + 4}
                  textAnchor="middle"
                  fill={isSelected ? '#111315' : textFill}
                  fontSize="11"
                  fontFamily="var(--bb-font-mono)"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
