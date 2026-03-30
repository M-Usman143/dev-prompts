import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, AlertTriangle, Download, Layout, ShieldCheck, Zap } from 'lucide-react';

import { AnalyzerUnlockModal } from './AnalyzerUnlockModal';
import { buildApiUrl } from '../../config/api';
import {
  ANALYSES_PER_CYCLE,
  MAX_CODE_LINES,
  countCodeLines,
  getRemainingAttemptsLabel,
} from './analyzerLimits';
import { useAnalyzerUsage } from './useAnalyzerUsage';

const LANGUAGE_OPTIONS = ['JavaScript', 'Python', 'Java', 'C++', 'Go', 'PHP', 'Docker', 'Terraform'];

type AnalysisLocation = {
  file?: string;
  line?: number;
  snippet?: string;
};

type AnalysisErrorItem = {
  type?: string;
  summary?: string;
  rootCause?: string;
  location?: AnalysisLocation;
};

type AnalysisSolution = {
  steps?: string[];
  fixedCode?: string;
};

type AnalysisResult = {
  errors?: AnalysisErrorItem[];
  solution?: AnalysisSolution;
};

export const DebugToolView = () => {
  const [language, setLanguage] = useState('JavaScript');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState('');
  const [copyFixedSuccess, setCopyFixedSuccess] = useState(false);
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);

  const {
    remainingAttempts,
    completedCycles,
    requiresAdUnlock,
    consumeAttempt,
    resetCycle,
  } = useAnalyzerUsage();

  const codeLineCount = useMemo(() => countCodeLines(code), [code]);
  const hasExceededLineLimit = codeLineCount > MAX_CODE_LINES;
  const lineCountLabel = `${codeLineCount}/${MAX_CODE_LINES} lines`;

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setAnalysisError('Please paste code to analyze.');
      return;
    }

    if (hasExceededLineLimit) {
      setAnalysisError(`Only ${MAX_CODE_LINES} lines of code can be analyzed at one time.`);
      return;
    }

    if (requiresAdUnlock) {
      setIsUnlockModalOpen(true);
      setAnalysisError(`You have used ${ANALYSES_PER_CYCLE} analyses. Watch the ad banner to unlock more.`);
      return;
    }

    setIsAnalyzing(true);
    setResult(null);
    setAnalysisError('');

    try {
      const response = await fetch(buildApiUrl('/api/v1/analyze'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          errorMessage: error.trim(),
          language,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
        consumeAttempt();
      } else {
        setAnalysisError(data.message || 'Failed to analyze code.');
      }
    } catch (requestError) {
      console.error(requestError);
      setAnalysisError('An error occurred while connecting to the server.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyFixed = () => {
    if (!result?.solution?.fixedCode) {
      return;
    }

    navigator.clipboard.writeText(result.solution.fixedCode);
    setCopyFixedSuccess(true);
    window.setTimeout(() => setCopyFixedSuccess(false), 2000);
  };

  return (
    <>
      <div className="min-h-screen bg-zinc-50/50 pb-20">
        <header className="mb-12 border-b border-zinc-100 bg-white py-8">
          <div className="mx-auto flex max-w-7xl items-end justify-between px-4 sm:px-6 lg:px-8">
            <div>
              <h1 className="mb-1 text-3xl font-bold text-zinc-900">AI Debug Tool</h1>
              <p className="text-sm text-zinc-500">Paste your code and error to get structured fixes instantly</p>
            </div>
            <span className="rounded-full border border-coral/20 bg-coral/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-coral">
              Beta
            </span>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 rounded-[32px] border border-zinc-100 bg-white p-8 shadow-sm md:p-12"
          >
            <div className="grid gap-8">
              <div className="grid gap-4 rounded-[28px] border border-zinc-100 bg-zinc-50/80 p-5 md:grid-cols-[1fr_auto_auto] md:items-center">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-400">Usage policy</p>
                  <p className="mt-2 text-sm text-zinc-600">
                    Submit up to {MAX_CODE_LINES} lines per analysis. Every cycle gives you {ANALYSES_PER_CYCLE} analyzer runs.
                  </p>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400">Remaining</p>
                  <p className="mt-1 text-sm font-bold text-zinc-900">{getRemainingAttemptsLabel(remainingAttempts)}</p>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400">Unlocked cycles</p>
                  <p className="mt-1 text-sm font-bold text-zinc-900">{completedCycles}</p>
                </div>
              </div>

              <div className="max-w-xs">
                <label className="mb-3 block text-xs font-bold uppercase tracking-widest text-zinc-400">Select Language</label>
                <select
                  value={language}
                  onChange={(event) => setLanguage(event.target.value)}
                  className="w-full cursor-pointer appearance-none rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm transition-all focus:border-coral focus:outline-none focus:ring-2 focus:ring-coral/20"
                >
                  {LANGUAGE_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-6 md:grid-cols-1">
                <div
                  className={`rounded-[28px] border p-4 transition-colors ${
                    hasExceededLineLimit ? 'border-red-200 bg-red-50/40' : 'border-transparent bg-transparent'
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">Paste Your Code</label>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                        hasExceededLineLimit ? 'bg-red-50 text-red-600' : 'bg-zinc-100 text-zinc-500'
                      }`}
                    >
                      {lineCountLabel}
                    </span>
                  </div>
                  <textarea
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder="// Paste your code here..."
                    className={`h-[250px] w-full resize-none overflow-y-auto rounded-2xl border p-6 font-mono text-sm text-zinc-600 transition-all focus:outline-none focus:ring-2 ${
                      hasExceededLineLimit
                        ? 'border-red-200 bg-red-50/60 focus:ring-red-100'
                        : 'border-zinc-100 bg-[#FAFAFA] focus:ring-coral/10'
                    }`}
                  />
                  <p className={`mt-3 text-xs ${hasExceededLineLimit ? 'text-red-600' : 'text-zinc-400'}`}>
                    {hasExceededLineLimit
                      ? `Reduce the pasted code to ${MAX_CODE_LINES} lines or fewer before analyzing.`
                      : 'Large files should be split into smaller chunks to keep results reliable.'}
                  </p>
                </div>

                <div>
                  <label className="mb-3 block text-xs font-bold uppercase tracking-widest text-zinc-400">Paste Error Message</label>
                  <textarea
                    value={error}
                    onChange={(event) => setError(event.target.value)}
                    placeholder="Optional: Uncaught ReferenceError: userData is not defined..."
                    className="h-[120px] w-full resize-none overflow-y-auto rounded-2xl border border-zinc-100 bg-[#FAFAFA] p-6 font-mono text-sm text-zinc-600 transition-all focus:outline-none focus:ring-2 focus:ring-coral/10"
                  />
                </div>
              </div>

              {analysisError && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {analysisError}
                </div>
              )}

              {requiresAdUnlock && (
                <div className="flex items-start gap-3 rounded-[28px] border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
                  <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                  <div>
                    Your 3 analyzer attempts are finished. Open the ad popup to watch the banner and unlock the next cycle.
                    <button
                      type="button"
                      onClick={() => setIsUnlockModalOpen(true)}
                      className="ml-2 font-bold text-amber-900 underline underline-offset-4"
                    >
                      Watch ad now
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="flex items-center gap-3 rounded-2xl bg-coral px-12 py-4 font-bold text-white shadow-lg shadow-coral/20 transition-all active:scale-95 hover:bg-coral/90 disabled:scale-100 disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <Activity className="h-5 w-5 animate-pulse" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Zap className="h-5 w-5" />
                      Analyze Error
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>

          {result?.errors && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto max-w-6xl space-y-12"
            >
              <div className="flex items-center gap-4 border-b border-zinc-100 pb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/10 text-coral">
                  <Activity className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-900">Analysis Results</h3>
                  <p className="text-sm text-zinc-500">
                    Found {result.errors.length} issue{result.errors.length > 1 ? 's' : ''} that need attention
                  </p>
                </div>
              </div>

              <div className="space-y-8">
                {result.errors.map((item, index) => (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    key={`${item.summary ?? 'issue'}-${index}`}
                    className="grid gap-6 rounded-[32px] border border-zinc-100 bg-white p-2 shadow-sm md:grid-cols-2"
                  >
                    <div className="space-y-6 p-8">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <span className="rounded-full border border-coral/20 bg-coral/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-coral">
                            Issue #{index + 1}
                          </span>
                          <span className="text-sm font-bold uppercase tracking-widest text-zinc-900">{item.type || 'Unknown'}</span>
                        </div>
                        <h4 className="text-lg font-bold leading-tight text-zinc-900">{item.summary || 'No summary provided'}</h4>
                      </div>

                      <div className="space-y-3">
                        <h5 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Root Cause</h5>
                        <p className="rounded-2xl border border-zinc-100 bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-600">
                          {item.rootCause || 'No root cause provided.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-center rounded-[28px] border border-zinc-100 bg-zinc-50 p-8">
                      <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-100 bg-white text-zinc-400">
                          <Layout className="h-4 w-4" />
                        </div>
                        <h5 className="text-[10px] font-bold uppercase tracking-widest text-zinc-900">Code Location</h5>
                      </div>

                      <div className="mb-4 inline-flex items-center gap-2 self-start rounded-lg border border-zinc-100 bg-white px-3 py-1.5 font-mono text-[10px] text-zinc-400">
                        <span className="text-zinc-900">{item.location?.file || 'unknown'}</span>
                        <span className="h-1 w-1 rounded-full bg-zinc-200" />
                        <span>Line {item.location?.line || 'unknown'}</span>
                      </div>

                      <div className="overflow-x-auto rounded-2xl bg-zinc-900 p-6 font-mono text-xs text-white shadow-inner">
                        <div className="flex gap-4">
                          <span className="select-none text-zinc-600">{item.location?.line || '?'}</span>
                          <code className="whitespace-pre text-emerald-400">{item.location?.snippet || 'No snippet provided'}</code>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="rounded-3xl border border-zinc-100 bg-white p-8 shadow-sm">
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-500">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Solution</h4>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyFixed}
                    className="flex items-center gap-2 rounded-lg bg-zinc-50 px-4 py-2 text-xs font-bold text-zinc-600 transition-all hover:bg-zinc-100"
                  >
                    {copyFixedSuccess ? <ShieldCheck className="h-3 w-3" /> : <Download className="h-3 w-3" />}
                    {copyFixedSuccess ? 'Copied!' : 'Copy Fixed Code'}
                  </button>
                </div>

                <div className="grid gap-12 lg:grid-cols-5">
                  <div className="space-y-6 lg:col-span-2">
                    {(result.solution?.steps || []).map((step, index) => (
                      <div key={`${step}-${index}`} className="flex gap-4">
                        <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-zinc-100 bg-zinc-50 text-[10px] font-bold text-zinc-400">
                          {index + 1}
                        </div>
                        <p className="text-sm leading-relaxed text-zinc-500">{step}</p>
                      </div>
                    ))}
                  </div>
                  <div className="lg:col-span-3">
                    <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-6 font-mono text-xs text-zinc-300 shadow-xl">
                      <pre className="whitespace-pre">{result.solution?.fixedCode || '// No fixed code returned'}</pre>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <AnalyzerUnlockModal
        isOpen={isUnlockModalOpen}
        onClose={() => setIsUnlockModalOpen(false)}
        onUnlock={() => {
          resetCycle();
          setIsUnlockModalOpen(false);
          setAnalysisError('');
        }}
      />
    </>
  );
};
