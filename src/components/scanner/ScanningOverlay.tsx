import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import { AnimatedRadar } from '../motion';
import { useTheme } from '../../context/ThemeContext';
import { MODEL_CONFIG, type ModelProgressPayload } from '../../lib/semantic';

export interface ScanningOverlayProps {
  visible: boolean;
  progress: ModelProgressPayload | null;
  onCancel?: () => void;
}

export function ScanningOverlay({ visible, progress, onCancel }: ScanningOverlayProps) {
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const isDownloading = progress?.stage === 'loading-model';
  const isClassifying = progress?.stage === 'classifying';
  const hasRealPercent = typeof progress?.percent === 'number';
  const percent = hasRealPercent ? Math.max(0, Math.min(100, progress!.percent!)) : 0;

  const heading = isDownloading
    ? 'Downloading local ONNX model…'
    : isClassifying
      ? 'Analyzing clauses semantically…'
      : 'Initializing semantic engine…';

  const subtitle =
    progress?.message ??
    `Preparing ${MODEL_CONFIG.id} inside a local Web Worker. Zero policy text leaves your browser.`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-atomic="false"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.12 : 0.24 }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden rounded-[inherit] backdrop-blur-md px-6 text-center"
          style={{
            backgroundColor: isLight
              ? 'rgba(246, 242, 250, 0.9)'
              : 'rgba(4, 2, 8, 0.9)',
          }}
        >
          {/* Ambient crimson/violet bloom behind radar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: isLight
                ? 'radial-gradient(circle at 50% 48%, rgba(217, 20, 63, 0.12), rgba(109, 40, 217, 0.1) 40%, transparent 72%)'
                : 'radial-gradient(circle at 50% 48%, rgba(255, 46, 76, 0.2), rgba(157, 78, 221, 0.14) 38%, transparent 70%)',
            }}
          />

          {/* Centered atmospheric radar */}
          <div className="relative z-10 flex w-full max-w-md flex-col items-center">
            <AnimatedRadar
              size={128}
              variant={isDownloading ? 'violet' : 'crimson'}
              intensity="intense"
              showBlips
              ariaLabel="Running semantic privacy analysis locally"
            />

            <h2 className="mt-5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text)]">
              {heading}
            </h2>

            <p className="mt-2 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              {subtitle}
            </p>

            {/* Real byte/clause progress bar (only rendered when actual progress exists) */}
            {hasRealPercent && (
              <div className="mt-5 w-full space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                  <span>
                    {isDownloading
                      ? 'Download progress'
                      : isClassifying
                        ? `Clause ${(progress?.completedClauses ?? 0) + 1} / ${progress?.totalClauses ?? 0}`
                        : 'Progress'}
                  </span>
                  <span className="tabular-nums font-semibold text-[var(--text)]">{percent}%</span>
                </div>
                <div
                  className={`h-2 w-full overflow-hidden rounded-full border ${
                    isLight
                      ? 'border-[#6d28d9]/20 bg-[#6d28d9]/[0.08]'
                      : 'border-white/10 bg-white/[0.06]'
                  }`}
                >
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    style={{
                      background: isDownloading
                        ? isLight
                          ? 'linear-gradient(90deg, #6d28d9, #a855f7)'
                          : 'linear-gradient(90deg, #9d4edd, #c084fc)'
                        : isLight
                          ? 'linear-gradient(90deg, #6d28d9, #d9143f)'
                          : 'linear-gradient(90deg, #9d4edd, #ff2e4c)',
                      boxShadow: isDownloading
                        ? isLight
                          ? '0 0 10px rgba(109,40,217,0.35)'
                          : '0 0 12px rgba(192,132,252,0.6)'
                        : isLight
                          ? '0 0 10px rgba(217,20,63,0.35)'
                          : '0 0 12px rgba(255,46,76,0.6)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Current excerpt preview during real clause classification */}
            {/* Current excerpt preview + real ETA / throughput telemetry during classification */}
            {isClassifying && (progress?.etaSeconds || progress?.clausesPerSec || (progress?.cacheHits ?? 0) > 0) && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 font-mono text-[10.5px]">
                {typeof progress?.clausesPerSec === 'number' && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 tabular-nums ${
                      isLight
                        ? 'border-[#6d28d9]/20 bg-white/85 text-[#4c3763]'
                        : 'border-white/10 bg-white/[0.06] text-[#c2b5d1]'
                    }`}
                  >
                    {progress.clausesPerSec} clauses/s
                  </span>
                )}
                {typeof progress?.etaSeconds === 'number' && (
                  <span
                    className="rounded-full border px-2.5 py-0.5 tabular-nums"
                    style={{
                      borderColor: 'rgba(var(--brand-rgb-b), 0.45)',
                      backgroundColor: 'rgba(var(--brand-rgb-b), 0.14)',
                      color: isLight ? 'var(--brand-a)' : 'var(--brand-b-soft)',
                    }}
                  >
                    ~{progress.etaSeconds}s left
                  </span>
                )}
                {(progress?.cacheHits ?? 0) > 0 && (
                  <span
                    className={`rounded-full border px-2.5 py-0.5 tabular-nums ${
                      isLight
                        ? 'border-[#047857]/28 bg-[#d1fae5] text-[#047857]'
                        : 'border-[#34e5a6]/35 bg-[#34e5a6]/12 text-[#34e5a6]'
                    }`}
                  >
                    {progress.cacheHits} cached
                  </span>
                )}
              </div>
            )}

            {isClassifying && progress?.currentExcerpt && (
              <p
                className={`mt-3 max-w-full truncate rounded-lg border px-3 py-1.5 font-mono text-[10.5px] ${
                  isLight
                    ? 'border-[#6d28d9]/18 bg-white/90 text-[#4c3763] shadow-sm'
                    : 'border-white/10 bg-[#0d0716]/85 text-[#c2b5d1]'
                }`}
              >
                &ldquo;{progress.currentExcerpt}…&rdquo;
              </p>
            )}

            {isDownloading && (
              <p className="mt-3 font-mono text-[10.5px] text-[var(--text-muted)]">
                One-time download ({MODEL_CONFIG.approxDownloadLabel}). Weights are cached in this
                browser for offline future scans.
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-heading font-medium ${
                  isLight
                    ? 'border-[#047857]/28 bg-[#e6fbf3]/95 text-[#065f46]'
                    : 'border-[#34e5a6]/25 bg-[#0a2018]/70 text-[#8ef0cc]'
                }`}
              >
                <Lock
                  className={`h-3 w-3 ${isLight ? 'text-[#047857]' : 'text-[#34e5a6]'}`}
                  aria-hidden="true"
                />
                Zero policy text leaves browser
              </span>

              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-heading font-medium transition-colors cursor-pointer ${
                    isLight
                      ? 'border-[#6d28d9]/25 bg-white text-[#190e24] hover:border-[#d9143f]/50 hover:bg-[#ffe9ef] hover:text-[#9f1239]'
                      : 'border-white/15 bg-white/[0.06] text-[#f4eff8] hover:border-[#ff526b]/55 hover:bg-[#ff2e4c]/18'
                  }`}
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  Cancel
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
