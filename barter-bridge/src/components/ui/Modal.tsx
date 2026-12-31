import { ReactNode, useRef } from 'react';
import { Button } from './Button';
import { useFocusTrap } from './useFocusTrap';

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ open, title, onClose, children }: ModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(open, panelRef, onClose);
  if (!open) return null;

  return (
    <div className="bb-overlay" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bb-modal-title"
        className="bb-panel bb-panel-elevated"
        style={{ width: 'min(600px, 100%)', padding: 24 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
          <h2 id="bb-modal-title" className="bb-display" style={{ margin: 0, fontSize: '1.5rem' }}>
            {title}
          </h2>
          <Button variant="icon" aria-label="Close dialog" onClick={onClose}>
            ×
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
