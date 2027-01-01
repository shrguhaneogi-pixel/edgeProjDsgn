import { useEffect, useReducer, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { applyTheme, persistTheme, readResolvedTheme, subscribeTheme } from './design/theme';
import { BbTheme } from './design/tokens';
import { initialAppState, appReducer, surveyComplete } from './state/appReducer';
import { Header, StudioMode } from './components/Header';
import { EcosystemNav } from './components/EcosystemNav';
import { PairwiseChoiceCard } from './components/PairwiseChoiceCard';
import { PersonalSummary } from './components/PersonalSummary';
import { ASTCanvasSVG } from './components/ASTCanvasSVG';
import { ASTNodeInspector } from './components/ASTNodeInspector';
import { RankingChart } from './components/RankingChart';
import { ARIATreeFallback } from './components/ARIATreeFallback';
import { ProjectBriefing } from './components/ProjectBriefing';
import { MethodologyDrawer } from './components/MethodologyDrawer';
import { Button, DataBadge, SegmentedControl, SurfacePanel } from './components/ui';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ComparisonMode } from './data/projects';
import { solveBudgetCutoff } from './engine/budget';
import { weightsMatchBaseline } from './engine/simulation';

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialAppState);
  const [theme, setTheme] = useState<BbTheme>(() =>
    typeof document === 'undefined' ? 'light' : readResolvedTheme()
  );
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  useEffect(() => {
    applyTheme(readResolvedTheme());
    return subscribeTheme(setTheme);
  }, []);

  const currentComparison = state.comparisons[state.currentSurveyStep - 1] || state.comparisons[0];
  const selectedNode = state.selectedNodeId ? state.astNodes[state.selectedNodeId] || null : null;
  const currentSelectedChoice = currentComparison ? state.userChoices[currentComparison.id] : undefined;
  const canViewSummary = surveyComplete(state.userChoices, state.comparisons);
  const studioMode: StudioMode =
    state.viewMode === 'ADMIN_AST' || state.viewMode === 'ACCESSIBLE_TREE' ? 'simulate' : 'decide';
  const baselineBudget = solveBudgetCutoff(
    state.baselineRankings.map((row) => ({ projectId: row.projectId, costUsd: row.costUsd ?? 0 }))
  );
  const rankingProvenance = state.rankings[0]?.provenance ?? 'seeded-district';
  const baselineWeightsActive = weightsMatchBaseline(state.categoryWeights) && !state.includePersonalInSimulation;

  const handleSelectChoice = (projectId: string) => {
    if (!currentComparison) return;
    dispatch({
      type: 'RECORD_CHOICE',
      payload: { stepId: currentComparison.id, selectedProjectId: projectId },
    });
  };

  useEffect(() => {
    if (studioMode !== 'decide' || !currentComparison) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.defaultPrevented) return;
      if (methodologyOpen) return;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (target?.closest('[role="radiogroup"], [role="dialog"]')) return;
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
  }, [studioMode, currentComparison, methodologyOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div className="bb-app" style={{ display: 'flex', flexDirection: 'column' }}>
          <EcosystemNav currentApp="barter-bridge" />
          <Header
            mode={studioMode}
            themeLabel={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            onSetMode={(mode) =>
              dispatch({ type: 'SET_VIEW_MODE', payload: mode === 'simulate' ? 'ADMIN_AST' : 'RESIDENT_SURVEY' })
            }
            onOpenMethodology={() => setMethodologyOpen(true)}
            onReset={() => dispatch({ type: 'RESET_SURVEY' })}
            onToggleTheme={() => {
              const next = theme === 'dark' ? 'light' : 'dark';
              persistTheme(next);
              setTheme(next);
            }}
          />

          <main className="bb-studio" style={{ flex: 1 }}>
            {studioMode === 'decide' && currentComparison && (
              <>
                <ProjectBriefing projects={state.projects} />
                <div className="bb-decide-grid">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <SegmentedControl
                        label="Comparison schedule"
                        value={state.comparisonMode}
                        options={[
                          { id: 'quick', label: '5-pair quick pass' },
                          { id: 'full', label: '10-pair full pass' },
                        ]}
                        onChange={(mode: ComparisonMode) => dispatch({ type: 'SET_COMPARISON_MODE', payload: mode })}
                      />
                      <span className="bb-tabular">
                        {Object.keys(state.userChoices).length}/{state.comparisons.length} choices recorded
                      </span>
                    </div>
                    <p style={{ margin: 0 }}>
                      Choose one project in each pair. Use A/B or Left/Right arrows. You can go back and edit a previous choice.
                    </p>
                    <PairwiseChoiceCard
                      comparison={currentComparison}
                      selectedProjectId={currentSelectedChoice}
                      onSelectOption={handleSelectChoice}
                      currentStep={state.currentSurveyStep}
                      totalSteps={state.comparisons.length}
                    />
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                      <Button
                        variant="secondary"
                        onClick={() => dispatch({ type: 'SET_SURVEY_STEP', payload: state.currentSurveyStep - 1 })}
                        disabled={state.currentSurveyStep === 1}
                      >
                        <ArrowLeft size={16} aria-hidden="true" /> Previous
                      </Button>
                      {state.currentSurveyStep < state.comparisons.length ? (
                        <Button
                          variant="primary"
                          onClick={() => dispatch({ type: 'SET_SURVEY_STEP', payload: state.currentSurveyStep + 1 })}
                          disabled={!currentSelectedChoice}
                        >
                          Next <ArrowRight size={16} aria-hidden="true" />
                        </Button>
                      ) : (
                        <Button
                          variant="primary"
                          onClick={() => dispatch({ type: 'SET_VIEW_MODE', payload: 'PERSONAL_SUMMARY' })}
                          disabled={!canViewSummary}
                        >
                          Review personal priorities
                        </Button>
                      )}
                    </div>
                  </div>
                  <div>
                    {canViewSummary ? (
                      <PersonalSummary
                        userChoices={state.userChoices}
                        projects={state.projects}
                        comparisons={state.comparisons}
                        onRestartSurvey={() => dispatch({ type: 'RESET_SURVEY' })}
                        onViewAST={() => dispatch({ type: 'SET_VIEW_MODE', payload: 'ADMIN_AST' })}
                      />
                    ) : (
                      <SurfacePanel variant="hairline" style={{ padding: 16 }}>
                        <DataBadge kind="Personal" />
                        <p>Finish every pair to unlock the Bradley-Terry ranking, tie flags, and personal $5.0M cutoff.</p>
                      </SurfacePanel>
                    )}
                  </div>
                </div>
              </>
            )}

            {studioMode === 'simulate' && (
              <>
                <SurfacePanel variant="hairline" style={{ padding: 16, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                  <DataBadge kind="Seeded Demo" />
                  <span>Seeded District Baseline stays fixed.</span>
                  <DataBadge kind={rankingProvenance === 'simulated' ? 'Simulated' : 'Seeded Demo'} />
                  <span>
                    Current ranking provenance: {rankingProvenance}.
                    {baselineWeightsActive
                      ? ' Policy weights match the seeded baseline, so district scores stay at the seeded demo values.'
                      : ` Simulated Policy Outcome uses current weights${state.includePersonalInSimulation ? ' and your blended ballot' : ''}.`}
                  </span>
                </SurfacePanel>
                <div className="bb-sim-grid">
                  <RankingChart rankings={state.rankings} budget={state.budget} baselineBudget={baselineBudget} />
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
                <ASTCanvasSVG
                  nodes={state.astNodes}
                  selectedNodeId={state.selectedNodeId}
                  onSelectNode={(id) => dispatch({ type: 'SELECT_AST_NODE', payload: id })}
                />
                <div className="bb-ast-fallback-mobile">
                  <ARIATreeFallback
                    nodes={state.astNodes}
                    selectedNodeId={state.selectedNodeId}
                    onSelectNode={(id) => dispatch({ type: 'SELECT_AST_NODE', payload: id })}
                  />
                </div>
              </>
            )}
          </main>

          <footer className="bb-tabular" style={{ borderTop: '1px solid var(--bb-hairline)', padding: '16px 24px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--bb-secondary)' }}>
            Civic budget prioritization studio. Seeded demo data stays local to this session.
          </footer>

          <MethodologyDrawer open={methodologyOpen} onClose={() => setMethodologyOpen(false)} />
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}
