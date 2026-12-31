import { useEffect, useReducer, useState } from 'react';
import { applyTheme, persistTheme, readResolvedTheme, subscribeTheme } from './design/theme';
import { BbTheme } from './design/tokens';
import { Button } from './components/ui';
import { initialAppState, appReducer, surveyComplete } from './state/appReducer';
import { Header } from './components/Header';
import { EcosystemNav } from './components/EcosystemNav';
import { PairwiseChoiceCard } from './components/PairwiseChoiceCard';
import { PersonalSummary } from './components/PersonalSummary';
import { ASTCanvasSVG } from './components/ASTCanvasSVG';
import { ASTNodeInspector } from './components/ASTNodeInspector';
import { RankingChart } from './components/RankingChart';
import { ARIATreeFallback } from './components/ARIATreeFallback';
import { TestRunnerModal } from './components/TestRunnerModal';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialAppState);
  const [theme, setTheme] = useState<BbTheme>(() =>
    typeof document === 'undefined' ? 'light' : readResolvedTheme()
  );

  useEffect(() => {
    applyTheme(readResolvedTheme());
    return subscribeTheme(setTheme);
  }, []);

  const currentComparison = state.comparisons[state.currentSurveyStep - 1] || state.comparisons[0];
  const selectedNode = state.selectedNodeId ? state.astNodes[state.selectedNodeId] || null : null;
  const currentSelectedChoice = currentComparison ? state.userChoices[currentComparison.id] : undefined;
  const canViewSummary = surveyComplete(state.userChoices, state.comparisons);

  const handleSelectChoice = (projectId: string) => {
    if (!currentComparison) return;
    dispatch({
      type: 'RECORD_CHOICE',
      payload: { stepId: currentComparison.id, selectedProjectId: projectId },
    });
  };

  useEffect(() => {
    if (state.viewMode !== 'RESIDENT_SURVEY' || !currentComparison) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.key === 'a' || event.key === 'A' || event.key === 'ArrowLeft') {
        event.preventDefault();
        handleSelectChoice(currentComparison.projectA.id);
      }
      if (event.key === 'b' || event.key === 'B' || event.key === 'ArrowRight') {
        event.preventDefault();
        handleSelectChoice(currentComparison.projectB.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.viewMode, currentComparison]);

  return (
    <div className="bb-app" style={{ display: 'flex', flexDirection: 'column' }}>
      <EcosystemNav currentApp="barter-bridge" />
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '8px 24px 0' }}>
        <Button
          variant="ghost"
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={() => {
            const next = theme === 'dark' ? 'light' : 'dark';
            persistTheme(next);
            setTheme(next);
          }}
        >
          {theme === 'dark' ? 'Light theme' : 'Dark theme'}
        </Button>
      </div>

      <Header
        viewMode={state.viewMode}
        canViewSummary={canViewSummary}
        comparisonMode={state.comparisonMode}
        onSetViewMode={(mode) => dispatch({ type: 'SET_VIEW_MODE', payload: mode })}
        onOpenTestRunner={() => dispatch({ type: 'TOGGLE_TEST_MODAL' })}
        onSetComparisonMode={(mode) => dispatch({ type: 'SET_COMPARISON_MODE', payload: mode })}
      />

      <main style={{ flex: 1, padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        {state.viewMode === 'RESIDENT_SURVEY' && currentComparison && (
          <div className="motion-view-stage">
          <div className="motion-view-enter" style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
            <p style={{ margin: 0 }}>Choose one project in each of the {state.comparisons.length} pairs. Your choices stay in this browser session. Use A/B or Left/Right arrows to select.</p>
            <div key={state.currentSurveyStep} className="motion-step-enter" style={{ width: '100%' }}>
            <PairwiseChoiceCard
              comparison={currentComparison}
              selectedProjectId={currentSelectedChoice}
              onSelectOption={handleSelectChoice}
              currentStep={state.currentSurveyStep}
              totalSteps={state.comparisons.length}
            />
            </div>

            <div style={{ display: 'flex', gap: '12px', maxWidth: '800px', width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Button
                variant="secondary"
                onClick={() => dispatch({ type: 'SET_SURVEY_STEP', payload: state.currentSurveyStep - 1 })}
                disabled={state.currentSurveyStep === 1}
              >
                <ArrowLeft size={16} aria-hidden="true" /> PREVIOUS STEP
              </Button>

              <Button variant="ghost" onClick={() => dispatch({ type: 'RESET_SURVEY' })}>
                <RotateCcw size={14} aria-hidden="true" /> RESET SURVEY
              </Button>

              {state.currentSurveyStep < state.comparisons.length ? (
                <Button
                  variant="primary"
                  onClick={() => dispatch({ type: 'SET_SURVEY_STEP', payload: state.currentSurveyStep + 1 })}
                  disabled={!currentSelectedChoice}
                >
                  NEXT STEP <ArrowRight size={16} aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => dispatch({ type: 'SET_VIEW_MODE', payload: 'PERSONAL_SUMMARY' })}
                  disabled={!canViewSummary}
                >
                  VIEW MY SUMMARY
                </Button>
              )}
            </div>
          </div>
          </div>
        )}

        {state.viewMode === 'PERSONAL_SUMMARY' && (
          <div className="motion-view-stage">
          <div className="motion-view-enter">
          <PersonalSummary
            userChoices={state.userChoices}
            projects={state.projects}
            comparisons={state.comparisons}
            onRestartSurvey={() => dispatch({ type: 'RESET_SURVEY' })}
            onViewAST={() => dispatch({ type: 'SET_VIEW_MODE', payload: 'ADMIN_AST' })}
          />
          </div>
          </div>
        )}

        {state.viewMode === 'ADMIN_AST' && (
          <div className="motion-view-stage">
          <div className="motion-view-enter" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '24px' }}>
            <div style={{ minWidth: 0 }}>
              <RankingChart rankings={state.rankings} budget={state.budget} />
            </div>

            <div style={{ minWidth: 0 }}>
              <ASTCanvasSVG
                nodes={state.astNodes}
                selectedNodeId={state.selectedNodeId}
                onSelectNode={(id) => dispatch({ type: 'SELECT_AST_NODE', payload: id })}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <ASTNodeInspector
                selectedNode={selectedNode}
                categoryWeights={state.categoryWeights}
                includePersonalInSimulation={state.includePersonalInSimulation}
                canBlendPersonal={canViewSummary}
                onWeightChange={(cat, w) =>
                  dispatch({ type: 'UPDATE_CATEGORY_WEIGHT', payload: { category: cat, weight: w } })
                }
                onResetWeights={() => dispatch({ type: 'RESET_SIMULATION_WEIGHTS' })}
                onTogglePersonal={(value) => dispatch({ type: 'SET_INCLUDE_PERSONAL', payload: value })}
              />
            </div>
          </div>
          </div>
        )}

        {state.viewMode === 'ACCESSIBLE_TREE' && (
          <div className="motion-view-stage">
          <div className="motion-view-enter">
          <ARIATreeFallback
            nodes={state.astNodes}
            selectedNodeId={state.selectedNodeId}
            onSelectNode={(id) => dispatch({ type: 'SELECT_AST_NODE', payload: id })}
          />
          </div>
          </div>
        )}
      </main>

      <footer className="bb-tabular" style={{ borderTop: '1px solid var(--bb-hairline)', padding: '16px 24px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--bb-secondary)' }}>
        Civic budget prioritization studio. Seeded demo data stays local to this session.
      </footer>

      <TestRunnerModal isOpen={state.isTestModalOpen} onClose={() => dispatch({ type: 'TOGGLE_TEST_MODAL' })} />
    </div>
  );
}
