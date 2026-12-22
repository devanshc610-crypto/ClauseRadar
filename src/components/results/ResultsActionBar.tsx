import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Check,
  Clock,
  Copy,
  Download,
  FileText,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  Cpu,
} from 'lucide-react';
import { formatSemanticReportText, type SemanticAnalysisResult } from '../../lib/semantic';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { useSound } from '../../context/SoundContext';
import { MagneticButton, WobblyButton } from '../motion';
import {
  buildReportFilename,
  copyTextToClipboard,
  downloadTextFile,
  formatAnalyzedTimestamp,
} from './types';

export interface ResultsActionBarProps {
  result: SemanticAnalysisResult;
}

type CopyState = 'idle' | 'copied' | 'error';

export function ResultsActionBar({ result }: ResultsActionBarProps) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { playCopy } = useSound();
  const shouldReduceMotion = useReducedMotion();
  const isLight = theme === 'light';
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [copyBurst, setCopyBurst] = useState(0);
  const [downloaded, setDownloaded] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const downloadTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (downloadTimerRef.current !== null) window.clearTimeout(downloadTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(formatSemanticReportText(result));
    setCopyState(ok ? 'copied' : 'error');
    if (ok) {
      setCopyBurst((b) => b + 1);
      playCopy();
    }
    showToast(
      ok ? 'Semantic report copied to clipboard.' : 'Could not copy report to clipboard.',
      ok ? 'success' : 'warning'
    );
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2400);
  };

  const handleDownload = () => {
    const content = formatSemanticReportText(result);
    const filename = buildReportFilename(result.analyzedAt);
    downloadTextFile(content, filename);
    setDownloaded(true);
    showToast(`Downloaded ${filename}`, 'success');
    if (downloadTimerRef.current !== null) window.clearTimeout(downloadTimerRef.current);
    downloadTimerRef.current = window.setTimeout(() => setDownloaded(false), 2200);
  };

  const documentLabel = result.fileName?.trim() ? result.fileName : 'Pasted Policy';

  const successBtnClass = isLight
    ? '!border-[#047857]/45 !bg-[#047857]/10 !text-[#047857]'
    : '!border-[#34e5a6]/50 !bg-[#34e5a6]/12 !text-[#34e5a6]';

  const errorBtnClass = isLight
    ? '!border-[#be123c]/45 !bg-[#d9143f]/10 !text-[#be123c]'
    : '!border-[#ff3b5c]/50 !bg-[#ff3b5c]/12 !text-[#ff3b5c]';

  const neutralSecondaryLightClass = isLight
    ? '!border-[#5b2182]/20 !bg-white/85 !text-[#190e24] hover:!border-[#be123c]/45 hover:!bg-white'
    : '';

  return (
    <header className="glass-panel rounded-2xl p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Document metadata */}
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium"
              style={{
                borderColor: isLight ? 'rgba(4, 120, 87, 0.3)' : 'rgba(52, 229, 166, 0.32)',
                backgroundColor: isLight ? 'rgba(4, 120, 87, 0.08)' : 'rgba(52, 229, 166, 0.1)',
                color: isLight ? '#047857' : '#34e5a6',
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              On-Device Semantic NLI
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium"
              style={{
                borderColor: isLight ? 'rgba(109, 40, 217, 0.25)' : 'rgba(192, 132, 252, 0.25)',
                backgroundColor: isLight ? 'rgba(109, 40, 217, 0.08)' : 'rgba(157, 78, 221, 0.12)',
                color: isLight ? '#5b21b6' : '#d8b4fe',
              }}
            >
              <Cpu className="h-3 w-3" aria-hidden="true" />
              {result.model.backend.toUpperCase()} · {(result.inferenceMs / 1000).toFixed(1)}s
            </span>
            <span
              className="font-mono text-[11px] uppercase tracking-[0.14em]"
              style={{ color: 'var(--text-faint)' }}
            >
              ID · {result.id.toUpperCase()}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
            <h1
              className="flex min-w-0 items-center gap-2 font-heading text-lg font-semibold sm:text-xl"
              style={{ color: 'var(--text)' }}
            >
              <FileText
                className="h-4.5 w-4.5 shrink-0"
                style={{ color: isLight ? '#6d28d9' : '#c084fc' }}
                aria-hidden="true"
              />
              <span className="truncate">{documentLabel}</span>
            </h1>
          </div>

          <div
            className="flex flex-wrap items-center gap-x-3.5 gap-y-1 font-mono text-xs"
            style={{ color: 'var(--text-muted)' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" style={{ color: 'var(--text-faint)' }} aria-hidden="true" />
              {formatAnalyzedTimestamp(result.analyzedAt)}
            </span>
            <span className="hidden sm:inline" style={{ color: 'var(--text-faint)' }} aria-hidden="true">•</span>
            <span>{result.totals.totalClauses} clauses evaluated</span>
            <span style={{ color: 'var(--text-faint)' }} aria-hidden="true">•</span>
            <span>{result.wordCount.toLocaleString()} words</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="relative inline-flex">
            {/* Glowing ring burst on copy success */}
            <AnimatePresence>
              {copyBurst > 0 && copyState === 'copied' && !shouldReduceMotion && (
                <motion.span
                  key={copyBurst}
                  aria-hidden="true"
                  initial={{ scale: 0.78, opacity: 0.9 }}
                  animate={{ scale: 1.55, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-0 rounded-xl border-2"
                  style={{
                    borderColor: isLight ? '#047857' : '#34e5a6',
                    boxShadow: isLight
                      ? '0 0 18px rgba(4, 120, 87, 0.45)'
                      : '0 0 22px rgba(52, 229, 166, 0.65)',
                  }}
                />
              )}
            </AnimatePresence>

            {/* Floating +Copied badge */}
            <AnimatePresence>
              {copyState === 'copied' && !shouldReduceMotion && (
                <motion.span
                  key={`badge-${copyBurst}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 6, scale: 0.8 }}
                  animate={{ opacity: 1, y: -26, scale: 1 }}
                  exit={{ opacity: 0, y: -38, scale: 0.9 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em]"
                  style={{
                    borderColor: isLight ? 'rgba(4,120,87,0.4)' : 'rgba(52,229,166,0.5)',
                    backgroundColor: isLight ? '#d1fae5' : 'rgba(10,36,28,0.94)',
                    color: isLight ? '#065f46' : '#34e5a6',
                  }}
                >
                  +Copied
                </motion.span>
              )}
            </AnimatePresence>

            <WobblyButton
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              data-cursor-label="COPY"
              ariaLabel={
                copyState === 'copied'
                  ? 'Report copied to clipboard'
                  : copyState === 'error'
                    ? 'Failed to copy report'
                    : 'Copy formatted report to clipboard'
              }
              className={
                copyState === 'copied'
                  ? successBtnClass
                  : copyState === 'error'
                    ? errorBtnClass
                    : neutralSecondaryLightClass
              }
            >
              <AnimatePresence mode="wait" initial={false}>
                {copyState === 'copied' ? (
                  <motion.span
                    key="copied"
                    initial={shouldReduceMotion ? { opacity: 1 } : { scale: 0.65, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.75, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copied!
                  </motion.span>
                ) : copyState === 'error' ? (
                  <motion.span
                    key="error"
                    initial={shouldReduceMotion ? { opacity: 1 } : { scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy failed
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={shouldReduceMotion ? { opacity: 1 } : { scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.85, opacity: 0 }}
                    transition={{ duration: 0.14 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy Results
                  </motion.span>
                )}
              </AnimatePresence>
            </WobblyButton>
          </div>

          <WobblyButton
            variant="secondary"
            size="sm"
            onClick={handleDownload}
            ariaLabel="Download report as a text file"
            className={downloaded ? successBtnClass : neutralSecondaryLightClass}
          >
            {downloaded ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Downloaded
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download Report
              </>
            )}
          </WobblyButton>

          <MagneticButton
            to="/scanner"
            ariaLabel="Rescan policy in Scanner (keeps your current text loaded)"
            title="Edit and rescan your loaded policy"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#ff526b]/55 bg-gradient-to-br from-[#ff2e4c] via-[#c81d4e] to-[#7b2cbf] px-3.5 py-2 font-heading text-xs font-semibold tracking-tight text-white shadow-[0_10px_28px_-12px_rgba(255,46,76,0.72)] transition-shadow hover:shadow-[0_12px_34px_-10px_rgba(255,46,76,0.88),0_0_20px_rgba(157,78,221,0.34)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Rescan
          </MagneticButton>
        </div>
      </div>

      {/* Screen-reader live region for copy/download status */}
      <span className="sr-only" aria-live="polite">
        {copyState === 'copied'
          ? 'Report copied to clipboard.'
          : copyState === 'error'
            ? 'Unable to copy report to clipboard.'
            : downloaded
              ? 'Report downloaded.'
              : ''}
      </span>
    </header>
  );
}
