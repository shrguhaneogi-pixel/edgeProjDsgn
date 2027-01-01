import { m } from 'motion/react';

interface DecisionBridgeProps {
  lean: 'left' | 'right' | 'center';
  progress: number;
}

export function DecisionBridge({ lean, progress }: DecisionBridgeProps) {
  const tilt = lean === 'left' ? -8 : lean === 'right' ? 8 : 0;
  const pathOffset = lean === 'left' ? 0.15 : lean === 'right' ? 0.85 : 0.5;

  return (
    <div aria-hidden="true" style={{ display: 'grid', placeItems: 'center', minHeight: 140 }}>
      <m.svg
        viewBox="0 0 180 120"
        width="100%"
        height="140"
        animate={{ rotate: tilt }}
        transition={{ type: 'spring', stiffness: 180, damping: 22 }}
      >
        <m.path
          d="M12 88 C 48 88, 52 28, 90 28 C 128 28, 132 88, 168 88"
          fill="none"
          stroke="var(--bb-ink)"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: Math.max(0.2, progress), pathOffset }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
        <m.rect
          x={lean === 'left' ? 28 : lean === 'right' ? 128 : 78}
          y="78"
          width="24"
          height="10"
          fill="var(--bb-accent)"
          animate={{ x: lean === 'left' ? 28 : lean === 'right' ? 128 : 78 }}
        />
        <text x="90" y="112" textAnchor="middle" fill="var(--bb-secondary)" fontSize="10" fontFamily="var(--bb-font-mono)">
          DECISION BRIDGE
        </text>
      </m.svg>
    </div>
  );
}
