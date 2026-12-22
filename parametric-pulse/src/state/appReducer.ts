import { AppState, AppAction } from '../types/stateModel';
import { demoScenarios } from '../data/demoScenarios';
import { nextPayoutStep, selectPayout } from './payout';

export const initialAppState: AppState = {
  activeScenarioId: 'scenario-b-cat4',
  scenarios: demoScenarios,
  currentHourIndex: 24, // Landfall checkpoint
  isPlaying: false,
  playbackSpeed: 1,
  selectedAssetId: 'asset-harbor-1',
  payoutStep: 'IDLE',
  payoutRunId: 0,
  payoutEvents: [],
  viewMode: 'OPERATIONS_DASHBOARD',
  isLoading: false,
  hasError: false,
  errorMessage: null,
  reducedMotion: false
};

function resetPayout(state: AppState): AppState {
  // Invalidate callbacks already queued before the timer cleanup, even across a restart.
  return { ...state, payoutRunId: state.payoutRunId + 1, payoutStep: 'IDLE', payoutEvents: [] };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_SCENARIO':
      if (state.activeScenarioId === action.payload) return state;
      return resetPayout({ ...state, activeScenarioId: action.payload });

    case 'SET_HOUR_INDEX': {
      const currentHourIndex = Math.max(0, Math.min(48, action.payload));
      if (currentHourIndex === state.currentHourIndex) return state;
      return resetPayout({ ...state, currentHourIndex });
    }

    case 'TOGGLE_PLAYBACK':
      return {
        ...state,
        isPlaying: !state.isPlaying
      };

    case 'SET_PLAYBACK_SPEED':
      return {
        ...state,
        playbackSpeed: action.payload
      };

    case 'SET_SELECTED_ASSET':
      if (state.selectedAssetId === action.payload) return state;
      return resetPayout({ ...state, selectedAssetId: action.payload });

    case 'SET_PAYOUT_STEP':
      if (action.runId !== state.payoutRunId ||
          action.payload !== nextPayoutStep[state.payoutStep] ||
          !selectPayout(state)?.evaluation.eligible) return state;
      return { ...state, payoutStep: action.payload };

    case 'RESET_PAYOUT':
      return resetPayout(state);

    case 'SET_VIEW_MODE':
      return {
        ...state,
        viewMode: action.payload
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      };

    case 'SET_ERROR':
      return {
        ...state,
        hasError: action.payload !== null,
        errorMessage: action.payload
      };

    case 'TOGGLE_REDUCED_MOTION':
      return {
        ...state,
        reducedMotion: !state.reducedMotion
      };

    default:
      return state;
  }
}
