import React, { useEffect, useRef, useState } from 'react';
import { runTests } from '../utils/astEvaluator.test';
import { CheckCircle2, XCircle, Play, X } from 'lucide-react';

interface TestRunnerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TestRunnerModal: React.FC<TestRunnerModalProps> = ({ isOpen, onClose }) => {
  const [testResults, setTestResults] = useState<{ passed: number; failed: number; logs: string[] } | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRun = () => {
    const results = runTests();
    setTestResults(results);
  };

  return (
    <div
      className="motion-modal-overlay"
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(249, 248, 246, 0.85)',
        backdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="test-runner-title"
        onClick={(event) => event.stopPropagation()}
        className="motion-modal-panel"
        style={{
          background: '#FFFFFF',
          border: '2px solid #000000',
          boxShadow: '8px 8px 0px #000000',
          borderRadius: '6px',
          padding: '24px',
          maxWidth: '600px',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 id="test-runner-title" style={{ margin: 0, fontSize: '1.25rem', color: '#18181B', fontFamily: 'Space Grotesk, sans-serif' }}>
              UNIT TEST SUITE
            </h2>
            <span style={{ fontSize: '0.75rem', color: '#71717A', fontFamily: 'JetBrains Mono, monospace' }}>
              AST Scoring & Ranking Simulator Verification
            </span>
          </div>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close test runner"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#18181B', cursor: 'pointer' }}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleRun}
          style={{
            background: '#B2FF05',
            color: '#000000',
            border: '2px solid #000000',
            padding: '10px 16px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            justifyContent: 'center',
            fontFamily: 'Space Grotesk, sans-serif',
          }}
        >
          <Play size={16} aria-hidden="true" />
          EXECUTE ALL UNIT TESTS
        </button>

        {testResults && (
          <div style={{ background: '#F9F8F6', border: '2px solid #000000', borderRadius: '4px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '16px', fontWeight: 700, fontSize: '0.9rem', fontFamily: 'Space Grotesk, sans-serif' }}>
              <span style={{ color: '#10B981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={16} aria-hidden="true" /> {testResults.passed} PASSED
              </span>
              <span style={{ color: '#EF4444', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <XCircle size={16} aria-hidden="true" /> {testResults.failed} FAILED
              </span>
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem', color: '#18181B', display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px' }}>
              {testResults.logs.map((log, i) => (
                <div key={i} style={{ color: log.startsWith('✓') ? '#15803D' : '#B91C1C' }}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
