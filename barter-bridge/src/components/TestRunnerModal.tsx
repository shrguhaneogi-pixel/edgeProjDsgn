import { useState } from 'react';
import { runTests } from '../utils/astEvaluator.test';
import { CheckCircle2, XCircle, Play } from 'lucide-react';
import { Button, Modal } from './ui';

interface TestRunnerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TestRunnerModal: React.FC<TestRunnerModalProps> = ({ isOpen, onClose }) => {
  const [testResults, setTestResults] = useState<{ passed: number; failed: number; logs: string[] } | null>(null);

  const handleRun = () => {
    setTestResults(runTests());
  };

  return (
    <Modal open={isOpen} title="Unit test suite" onClose={onClose}>
      <p className="bb-tabular" style={{ margin: 0, fontSize: '0.75rem', color: 'var(--bb-secondary)' }}>
        AST scoring and ranking simulator verification
      </p>
      <Button variant="primary" onClick={handleRun}>
        <Play size={16} aria-hidden="true" />
        EXECUTE ALL UNIT TESTS
      </Button>
      {testResults && (
        <div className="bb-panel bb-panel-hairline" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 16, fontWeight: 700 }}>
            <span style={{ color: 'var(--bb-funded)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={16} aria-hidden="true" /> {testResults.passed} PASSED
            </span>
            <span style={{ color: 'var(--bb-danger)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <XCircle size={16} aria-hidden="true" /> {testResults.failed} FAILED
            </span>
          </div>
          <div className="bb-tabular" style={{ fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {testResults.logs.map((log, i) => (
              <div key={i} style={{ color: log.startsWith('✓') ? 'var(--bb-funded)' : 'var(--bb-danger)' }}>
                {log}
              </div>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
};
