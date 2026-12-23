import { useState, useReducer, useEffect } from 'react';
import { initialAppState, appReducer } from './state/appReducer';
import { schedulePayoutStep, selectPayout } from './state/payout';
import { Header } from './components/Header';
import { StormCanvas2D } from './components/StormCanvas2D';
import { TimeScrubber } from './components/TimeScrubber';
import { TelemetryInspector } from './components/TelemetryInspector';
import { TriggerRuleCard } from './components/TriggerRuleCard';
import { PayoutStateMachine } from './components/PayoutStateMachine';
import { AccessibleTableFallback } from './components/AccessibleTableFallback';
import { TestRunnerModal } from './components/TestRunnerModal';
import { EcosystemNav } from './components/EcosystemNav';
import { AlertCircle } from 'lucide-react';

export default function App() {
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [state, dispatch] = useReducer(appReducer, initialAppState);
  useEffect(
    () => schedulePayoutStep(state.payoutStep, state.payoutRunId, dispatch),
    [state.payoutStep, state.payoutRunId]
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyReducedMotion = () => {
      if (mediaQuery.matches !== state.reducedMotion) {
        dispatch({ type: 'TOGGLE_REDUCED_MOTION' });
      }
      if (mediaQuery.matches && state.isPlaying) {
        dispatch({ type: 'TOGGLE_PLAYBACK' });
      }
    };
    applyReducedMotion();
    mediaQuery.addEventListener('change', applyReducedMotion);
    return () => mediaQuery.removeEventListener('change', applyReducedMotion);
  }, [state.reducedMotion, state.isPlaying]);

  // Auto-play interval effect
  useEffect(() => {
    let interval: number;
    if (state.isPlaying) {
      interval = window.setInterval(() => {
        dispatch({
          type: 'SET_HOUR_INDEX',
          payload: (state.currentHourIndex + 1) % 49,
        });
      }, 1000 / state.playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [state.isPlaying, state.currentHourIndex, state.playbackSpeed]);

  const selection = selectPayout(state);
  if (!selection) return <p role="alert">No matching scenario or asset. Simulated payout unavailable.</p>;
  const { scenario: activeScenario, checkpoint: currentCheckpoint, asset: selectedAsset, evaluation } = selection;

  return (
    <div style={{ minHeight: '100vh', background: '#06080F', color: '#F8FAFC', display: 'flex', flexDirection: 'column' }}>
      <EcosystemNav currentApp="parametric-pulse" />
      {/* Header Navigation */}
      <Header
        scenarios={state.scenarios}
        activeScenarioId={state.activeScenarioId}
        onSelectScenario={(id) => dispatch({ type: 'SET_SCENARIO', payload: id })}
        viewMode={state.viewMode}
        onSetViewMode={(mode) => dispatch({ type: 'SET_VIEW_MODE', payload: mode })}
        onOpenTestRunner={() => setIsTestModalOpen(true)}
      />

      {/* Main Content View */}
      <main style={{ flex: 1, padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        {state.hasError && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #EF4444', color: '#EF4444', padding: '16px', borderRadius: '4px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={20} />
              <span>{state.errorMessage || 'An error occurred during telemetry processing.'}</span>
            </div>
            <button
              onClick={() => dispatch({ type: 'SET_ERROR', payload: null })}
              style={{ background: '#EF4444', color: '#FFF', border: 'none', borderRadius: '4px', padding: '6px 12px', cursor: 'pointer' }}
            >
              DISMISS
            </button>
          </div>
        )}

        {state.viewMode === 'ACCESSIBLE_TABLE' ? (
          <div className="motion-view-stage">
          <div className="motion-view-enter">
          <AccessibleTableFallback
            checkpoints={activeScenario.checkpoints}
            currentHour={state.currentHourIndex}
            selectedAsset={selectedAsset}
            rule={activeScenario.rule}
            onSelectHour={(h) => dispatch({ type: 'SET_HOUR_INDEX', payload: h })}
          />
          </div>
          </div>
        ) : (
          <div className="motion-view-stage">
          <div className="motion-view-enter" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px' }}>
            {/* Left 8 Columns: Storm Scene & Scrubber */}
            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <StormCanvas2D
                checkpoints={activeScenario.checkpoints}
                currentCheckpoint={currentCheckpoint}
                assets={activeScenario.assets}
                selectedAssetId={state.selectedAssetId}
                onSelectCheckpointHour={(h) => dispatch({ type: 'SET_HOUR_INDEX', payload: h })}
                onSelectAsset={(id) => dispatch({ type: 'SET_SELECTED_ASSET', payload: id })}
                reducedMotion={state.reducedMotion}
              />
              <TimeScrubber
                currentHour={state.currentHourIndex}
                maxHour={48}
                isPlaying={state.isPlaying}
                playbackSpeed={state.playbackSpeed}
                onHourChange={(h) => dispatch({ type: 'SET_HOUR_INDEX', payload: h })}
                onTogglePlay={() => dispatch({ type: 'TOGGLE_PLAYBACK' })}
                onSpeedChange={(s) => dispatch({ type: 'SET_PLAYBACK_SPEED', payload: s })}
              />
            </div>

            {/* Right 4 Columns: Telemetry, Rule Inspector, & Payout Engine */}
            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <TelemetryInspector
                checkpoint={currentCheckpoint}
                assets={activeScenario.assets}
                selectedAssetId={state.selectedAssetId}
                onSelectAsset={(id) => dispatch({ type: 'SET_SELECTED_ASSET', payload: id })}
              />
              <TriggerRuleCard
                rule={activeScenario.rule}
                checkpoint={currentCheckpoint}
                evaluation={evaluation}
              />
              <PayoutStateMachine
                currentStep={state.payoutStep}
                payoutAmountUsd={activeScenario.rule.payoutAmountUsd}
                eligible={evaluation.eligible}
                onExecutePayout={() => dispatch({
                  type: 'SET_PAYOUT_STEP', payload: 'EVALUATING', runId: state.payoutRunId
                })}
                onReset={() => dispatch({ type: 'RESET_PAYOUT' })}
              />
            </div>
          </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ background: '#0B0F19', borderTop: '1px solid #1E293B', padding: '16px 24px', textAlign: 'center', fontSize: '0.75rem', color: '#64748B', fontFamily: 'JetBrains Mono, monospace' }}>
        PARAMETRIC PULSE v1.0 // LOCAL SIMULATION // NO PAID EXTERNAL APIS REQUIRED
      </footer>

      {/* Interactive Unit Test Runner Modal */}
      <TestRunnerModal isOpen={isTestModalOpen} onClose={() => setIsTestModalOpen(false)} />
    </div>
  );
}
