import { AppState, AppAction } from '../types/stateModel';
import {
  comparisonsForMode,
  initialCategoryWeights,
  projects,
  quickComparisons,
} from '../data/projects';
import { demoASTNodes, demoBudget, demoRankings } from '../data/demoDistrictData';
import { evaluateAst } from '../engine/ast';
import { simulateDistrict } from '../engine/simulation';

export { initialCategoryWeights };

function validChoice(comparisons: AppState['comparisons'], stepId: string, projectId: string) {
  const step = comparisons.find((item) => item.id === stepId);
  if (!step) return false;
  return projectId === 'tie' || step.projectA.id === projectId || step.projectB.id === projectId;
}

export function surveyComplete(choices: AppState['userChoices'], comparisons: AppState['comparisons'] = quickComparisons) {
  return comparisons.every((step) => validChoice(comparisons, step.id, choices[step.id]));
}

function deriveSimulation(state: Pick<AppState, 'baselineRankings' | 'categoryWeights' | 'includePersonalInSimulation' | 'comparisons' | 'userChoices' | 'projects'>) {
  const snapshot = simulateDistrict({
    projectList: state.projects,
    baselineRankings: state.baselineRankings,
    categoryWeights: state.categoryWeights,
    includePersonalInSimulation: state.includePersonalInSimulation,
    comparisons: state.comparisons,
    choices: state.userChoices,
  });
  const astNodes = evaluateAst({
    projectList: state.projects,
    rankings: snapshot.rankings,
    categoryWeights: state.categoryWeights,
    budget: snapshot.budget,
    provenanceLabel:
      snapshot.provenance === 'simulated'
        ? state.includePersonalInSimulation
          ? 'Simulated ranking includes the resident ballot blended with seeded district votes.'
          : 'Simulated ranking uses seeded district votes and current policy weights.'
        : 'Baseline uses seeded district votes, not the current resident survey.',
  });
  return { rankings: snapshot.rankings, budget: snapshot.budget, astNodes };
}

export const initialAppState: AppState = {
  viewMode: 'RESIDENT_SURVEY',
  currentSurveyStep: 1,
  userChoices: {},
  selectedNodeId: 'node-root',
  categoryWeights: { ...initialCategoryWeights },
  projects,
  astNodes: demoASTNodes,
  rankings: demoRankings,
  baselineRankings: demoRankings,
  budget: demoBudget,
  comparisonMode: 'quick',
  comparisons: quickComparisons,
  includePersonalInSimulation: false,
  isTestModalOpen: false,
  isLoading: false,
  hasError: false,
  errorMessage: null,
  reducedMotion: false,
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_VIEW_MODE':
      if (action.payload === 'PERSONAL_SUMMARY' && !surveyComplete(state.userChoices, state.comparisons)) return state;
      return {
        ...state,
        viewMode: action.payload,
      };

    case 'RECORD_CHOICE': {
      if (!validChoice(state.comparisons, action.payload.stepId, action.payload.selectedProjectId)) return state;
      const userChoices = {
        ...state.userChoices,
        [action.payload.stepId]: action.payload.selectedProjectId,
      };
      const next = { ...state, userChoices };
      if (!state.includePersonalInSimulation) return next;
      return { ...next, ...deriveSimulation(next) };
    }

    case 'SET_SURVEY_STEP': {
      const firstMissing = state.comparisons.findIndex((step) => !state.userChoices[step.id]);
      const lastUnlocked = firstMissing === -1 ? state.comparisons.length : firstMissing + 1;
      return { ...state, currentSurveyStep: Math.max(1, Math.min(lastUnlocked, action.payload)) };
    }

    case 'RESET_SURVEY':
      return {
        ...initialAppState,
        categoryWeights: { ...initialCategoryWeights },
        isTestModalOpen: state.isTestModalOpen,
      };

    case 'SELECT_AST_NODE':
      return {
        ...state,
        selectedNodeId: action.payload,
      };

    case 'UPDATE_CATEGORY_WEIGHT': {
      const next = {
        ...state,
        categoryWeights: {
          ...state.categoryWeights,
          [action.payload.category]: action.payload.weight,
        },
      };
      return { ...next, ...deriveSimulation(next) };
    }

    case 'RESET_SIMULATION_WEIGHTS': {
      const next = {
        ...state,
        categoryWeights: { ...initialCategoryWeights },
        includePersonalInSimulation: false,
      };
      return { ...next, ...deriveSimulation(next) };
    }

    case 'TOGGLE_TEST_MODAL':
      return {
        ...state,
        isTestModalOpen: !state.isTestModalOpen,
      };

    case 'TOGGLE_REDUCED_MOTION':
      return {
        ...state,
        reducedMotion: !state.reducedMotion,
      };

    case 'SET_COMPARISON_MODE': {
      const comparisons = comparisonsForMode(action.payload);
      const next = {
        ...state,
        comparisonMode: action.payload,
        comparisons,
        currentSurveyStep: 1,
        userChoices: {},
        includePersonalInSimulation: false,
        viewMode: 'RESIDENT_SURVEY' as const,
      };
      return { ...next, ...deriveSimulation(next) };
    }

    case 'SET_INCLUDE_PERSONAL': {
      const next = { ...state, includePersonalInSimulation: action.payload };
      return { ...next, ...deriveSimulation(next) };
    }

    default:
      return state;
  }
}
