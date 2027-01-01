import { ReactNode, useRef } from 'react';
import { Button } from './Button';
import { useFocusTrap } from './useFocusTrap';

interface DrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Drawer({ open, title, onClose, children }: DrawerProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  useFocusTrap(open, panelRef, onClose);
  if (!open) return null;

  return (
    <>
      <div className="bb-overlay" onClick={onClose} />
      <aside
        ref={panelRef}
        className="bb-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bb-drawer-title"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
          <h2 id="bb-drawer-title" className="bb-display" style={{ margin: 0, fontSize: '1.5rem' }}>
            {title}
          </h2>
          <Button variant="icon" aria-label="Close drawer" onClick={onClose}>
            ×
          </Button>
        </div>
        {children}
      </aside>
    </>
  );
}
