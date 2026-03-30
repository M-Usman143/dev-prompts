import { useEffect, useState } from 'react';

import {
  ANALYZER_USAGE_STORAGE_KEY,
  ANALYSES_PER_CYCLE,
  AnalyzerUsageState,
  defaultAnalyzerUsageState,
} from './analyzerLimits';

const readStoredUsageState = (): AnalyzerUsageState => {
  if (typeof window === 'undefined') {
    return defaultAnalyzerUsageState();
  }

  try {
    const rawState = window.localStorage.getItem(ANALYZER_USAGE_STORAGE_KEY);

    if (!rawState) {
      return defaultAnalyzerUsageState();
    }

    const parsedState = JSON.parse(rawState) as Partial<AnalyzerUsageState>;
    const remainingAttempts = Number(parsedState.remainingAttempts);
    const completedCycles = Number(parsedState.completedCycles);

    if (
      Number.isNaN(remainingAttempts) ||
      Number.isNaN(completedCycles) ||
      remainingAttempts < 0 ||
      remainingAttempts > ANALYSES_PER_CYCLE ||
      completedCycles < 0
    ) {
      return defaultAnalyzerUsageState();
    }

    return {
      remainingAttempts,
      completedCycles,
    };
  } catch {
    return defaultAnalyzerUsageState();
  }
};

export const useAnalyzerUsage = () => {
  const [usageState, setUsageState] = useState<AnalyzerUsageState>(() => readStoredUsageState());

  useEffect(() => {
    window.localStorage.setItem(ANALYZER_USAGE_STORAGE_KEY, JSON.stringify(usageState));
  }, [usageState]);

  const consumeAttempt = () => {
    setUsageState((currentState) => ({
      ...currentState,
      remainingAttempts: Math.max(currentState.remainingAttempts - 1, 0),
    }));
  };

  const resetCycle = () => {
    setUsageState((currentState) => ({
      remainingAttempts: ANALYSES_PER_CYCLE,
      completedCycles: currentState.completedCycles + 1,
    }));
  };

  return {
    remainingAttempts: usageState.remainingAttempts,
    completedCycles: usageState.completedCycles,
    requiresAdUnlock: usageState.remainingAttempts === 0,
    consumeAttempt,
    resetCycle,
  };
};
