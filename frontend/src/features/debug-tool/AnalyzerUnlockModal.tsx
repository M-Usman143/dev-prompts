import { useEffect, useMemo, useState } from 'react';
import { Activity, Play, Tv } from 'lucide-react';
import { motion } from 'motion/react';

import { AD_WATCH_SECONDS, ANALYSES_PER_CYCLE } from './analyzerLimits';

type AnalyzerUnlockModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: () => void;
};

export const AnalyzerUnlockModal = ({
  isOpen,
  onClose,
  onUnlock,
}: AnalyzerUnlockModalProps) => {
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(AD_WATCH_SECONDS);

  useEffect(() => {
    if (!isOpen) {
      setIsWatchingAd(false);
      setSecondsLeft(AD_WATCH_SECONDS);
      return;
    }

    if (!isWatchingAd) {
      return;
    }

    if (secondsLeft === 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSecondsLeft((currentValue) => currentValue - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isOpen, isWatchingAd, secondsLeft]);

  useEffect(() => {
    if (!isWatchingAd || secondsLeft > 0) {
      return;
    }

    onUnlock();
    setIsWatchingAd(false);
    setSecondsLeft(AD_WATCH_SECONDS);
  }, [isWatchingAd, onUnlock, secondsLeft]);

  const ctaLabel = useMemo(() => {
    if (!isWatchingAd) {
      return 'Watch Ad Banner';
    }

    if (secondsLeft === 0) {
      return 'Unlocking...';
    }

    return `Watching Ad... ${secondsLeft}s`;
  }, [isWatchingAd, secondsLeft]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={() => {
          if (!isWatchingAd) {
            onClose();
          }
        }}
        className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative w-full max-w-2xl overflow-hidden rounded-[32px] border border-zinc-200 bg-white shadow-2xl"
      >
        <div className="border-b border-zinc-100 bg-zinc-50 px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/10 text-coral">
              <Tv className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-zinc-900">Analyzer limit reached</h3>
              <p className="text-sm text-zinc-500">
                You have used all {ANALYSES_PER_CYCLE} analyzer attempts in this cycle.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 px-8 py-8">
          <div className="rounded-[28px] border border-zinc-200 bg-gradient-to-br from-amber-50 via-white to-rose-50 p-6">
            <div className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-amber-600">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
              Sponsored banner
            </div>

            <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr] md:items-center">
              <div>
                <h4 className="text-2xl font-bold text-zinc-900">Need more code reviews?</h4>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                  Watch this short sponsor banner to unlock {ANALYSES_PER_CYCLE} more analyzer attempts.
                </p>
              </div>

              <div className="rounded-[24px] border border-white/70 bg-zinc-900 p-5 text-white shadow-xl">
                <div className="mb-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400">
                  <span>Ad banner</span>
                  <span>HD</span>
                </div>
                <div className="rounded-2xl bg-gradient-to-br from-coral via-[#ff8fa3] to-amber-300 p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/80">DevPrompt Sponsor</p>
                  <p className="mt-3 text-lg font-bold leading-tight">Ship faster with automated code review workflows.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-zinc-500">
              {isWatchingAd ? 'Keep this popup open until the ad finishes.' : 'Unlock the next 3 submissions by watching the banner once.'}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isWatchingAd}
                className="rounded-xl border border-zinc-200 px-5 py-3 text-sm font-bold text-zinc-500 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!isWatchingAd) {
                    setSecondsLeft(AD_WATCH_SECONDS);
                    setIsWatchingAd(true);
                  }
                }}
                disabled={isWatchingAd}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-80"
              >
                {isWatchingAd ? <Activity className="h-4 w-4 animate-pulse" /> : <Play className="h-4 w-4" />}
                {ctaLabel}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
