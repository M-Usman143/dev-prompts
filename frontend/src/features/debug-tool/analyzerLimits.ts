export const MAX_CODE_LINES = 500;
export const ANALYSES_PER_CYCLE = 3;
export const AD_WATCH_SECONDS = 5;
export const ANALYZER_USAGE_STORAGE_KEY = 'devprompt-debug-analyzer-usage';

export type AnalyzerUsageState = {
  remainingAttempts: number;
  completedCycles: number;
};

export const defaultAnalyzerUsageState = (): AnalyzerUsageState => ({
  remainingAttempts: ANALYSES_PER_CYCLE,
  completedCycles: 0,
});

export const countCodeLines = (value: string) => {
  if (!value) {
    return 0;
  }

  return value.split(/\r?\n/).length;
};

export const getRemainingAttemptsLabel = (remainingAttempts: number) => {
  return `${remainingAttempts}/${ANALYSES_PER_CYCLE} analyses left`;
};
