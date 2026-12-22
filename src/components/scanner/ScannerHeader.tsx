import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Radio,
  AlertTriangle,
  HardDriveDownload,
} from 'lucide-react';
import { TextReveal } from '../motion';
import type { ScanStatus } from '../../context/AnalysisContext';
import { useTheme } from '../../context/ThemeContext';
import { MODEL_CONFIG } from '../../lib/semantic';

export interface ScannerHeaderProps {
  status: ScanStatus;
  hasResult: boolean;
  modelCached?: boolean | null;
  lastScore?: number | null;
  lastGrade?: string | null;
}

function getStatusMeta(status: ScanStatus, isLight: boolean) {
  switch (status) {
    case 'idle':
      return {
        label: 'Ready to scan',
        dotClass: isLight ? 'bg-[#6d28d9]' : 'bg-[#a78bfa]',
        badgeClass: isLight
          ? 'border-[#6d28d9]/20 bg-white/85 text-[#4c3763]'
          : 'border-[#c084fc]/25 bg-[#12081a]/75 text-[#d8c8eb]',
        pulse: false,
      };
    case 'scanning':
      return {
        label: 'Analyzing in Web Worker…',
        dotClass: isLight ? 'bg-[#d9143f]' : 'bg-[#ff2e4c]',
        badgeClass: isLight
          ? 'border-[#d9143f]/35 bg-[#ffe9ef]/95 text-[#9f1239]'
          : 'border-[#ff2e4c]/45 bg-[#3b0b1e]/80 text-[#ffd5dc]',
        pulse: true,
      };
    case 'done':
      return {
        label: 'Semantic report saved',
        dotClass: isLight ? 'bg-[#047857]' : 'bg-[#34e5a6]',
        badgeClass: isLight
          ? 'border-[#047857]/30 bg-[#e6fbf3]/95 text-[#065f46]'
          : 'border-[#34e5a6]/35 bg-[#0a231b]/70 text-[#b6f7de]',
        pulse: false,
      };
    case 'error':
      return {
        label: 'Model error',
        dotClass: isLight ? 'bg-[#b45309]' : 'bg-[#ffb020]',
        badgeClass: isLight
          ? 'border-[#b45309]/35 bg-[#fff4df]/95 text-[#92400e]'
          : 'border-[#ffb020]/40 bg-[#2e1f06]/80 text-[#ffe0a3]',
        pulse: false,
      };
  }
}

export function ScannerHeader({
  status,
  hasResult,
  modelCached,
  lastScore,
  lastGrade,
}: ScannerHeaderProps) {
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const meta = getStatusMeta(status, isLight);

  return (
    <header className="mb-8 sm:mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex flex-wrap items-center gap-2.5 mb-4"
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-heading font-medium uppercase tracking-[0.14em] transition-colors ${
              isLight
                ? 'border-[#6d28d9]/25 bg-white/85 text-[#6d28d9] shadow-sm'
                : 'border-[#c084fc]/28 bg-[#12081a]/80 text-[#d8b4fe]'
            }`}
          >
            <ShieldCheck
              className={`h-3.5 w-3.5 ${isLight ? 'text-[#047857]' : 'text-[#34e5a6]'}`}
              aria-hidden="true"
            />
            On-Device Semantic AI
          </span>

          <span
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-heading font-medium tracking-wide transition-colors duration-300 ${meta.badgeClass}`}
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              {meta.pulse && !shouldReduceMotion && (
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-80 ${
                    isLight ? 'bg-[#d9143f]' : 'bg-[#ff2e4c]'
                  }`}
                />
              )}
              <span className={`relative inline-flex h-2 w-2 rounded-full ${meta.dotClass}`} />
            </span>
            {status === 'scanning' ? (
              <Radio
                className={`h-3 w-3 ${isLight ? 'text-[#d9143f]' : 'text-[#ff526b]'}`}
                aria-hidden="true"
              />
            ) : status === 'done' ? (
              <CheckCircle2
                className={`h-3 w-3 ${isLight ? 'text-[#047857]' : 'text-[#34e5a6]'}`}
                aria-hidden="true"
              />
            ) : status === 'error' ? (
              <AlertTriangle
                className={`h-3 w-3 ${isLight ? 'text-[#b45309]' : 'text-[#ffb020]'}`}
                aria-hidden="true"
              />
            ) : null}
            {meta.label}
          </span>

          {modelCached !== null && modelCached !== undefined && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-wide transition-colors ${
                modelCached
                  ? isLight
                    ? 'border-[#047857]/28 bg-[#e6fbf3]/90 text-[#065f46]'
                    : 'border-[#34e5a6]/28 bg-[#0a231b]/60 text-[#9cf4d2]'
                  : isLight
                    ? 'border-[#6d28d9]/20 bg-white/80 text-[#524066]'
                    : 'border-[#c084fc]/22 bg-[#100818]/75 text-[#b5a4c8]'
              }`}
              title={
                modelCached
                  ? 'ONNX weights are cached in this browser'
                  : `First run downloads ${MODEL_CONFIG.approxDownloadLabel} from Hugging Face CDN and caches locally`
              }
            >
              <HardDriveDownload className="h-3 w-3" aria-hidden="true" />
              {modelCached
                ? 'Model cached locally'
                : `1st run downloads ${MODEL_CONFIG.approxDownloadLabel}`}
            </span>
          )}
        </motion.div>

        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-[var(--text)]">
          <TextReveal text="Investigate a" as="span" mode="words" stagger={0.04} />{' '}
          <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em]">
            <motion.span
              initial={shouldReduceMotion ? false : { y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block text-gradient-radar"
            >
              privacy policy.
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed"
        >
          Paste policy text or drop a{' '}
          <span
            className={`font-mono rounded px-1 py-0.5 text-[0.92em] ${
              isLight ? 'bg-[#6d28d9]/[0.08] text-[#4c1d95]' : 'text-[#e2d5f0]'
            }`}
          >
            .txt
          </span>{' '}
          file. ClauseRadar runs quantized{' '}
          <span
            className={`font-mono rounded px-1 py-0.5 text-[0.92em] ${
              isLight ? 'bg-[#6d28d9]/[0.08] text-[#4c1d95]' : 'text-[#e2d5f0]'
            }`}
          >
            nli-deberta-v3-xsmall
          </span>{' '}
          inside a Web Worker to evaluate context, negation, and commitments — zero policy text ever
          leaves your browser.
        </motion.p>
      </div>

      {hasResult && status !== 'scanning' && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="shrink-0"
        >
          <Link
            to="/results"
            className={`group inline-flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-sm font-heading font-medium backdrop-blur-md transition-all duration-200 ${
              isLight
                ? 'border-[#6d28d9]/22 bg-white/88 text-[#190e24] shadow-[0_8px_24px_-12px_rgba(91,33,130,0.22)] hover:border-[#d9143f]/45 hover:bg-white'
                : 'border-[#c084fc]/25 bg-[#12081a]/80 text-[#f4eff8] hover:border-[#ff526b]/55 hover:bg-[#221032]/85 hover:shadow-[0_12px_28px_-14px_rgba(255,46,76,0.45)]'
            }`}
          >
            <span className="flex flex-col text-left leading-tight">
              <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Previous scan
              </span>
              <span className="flex items-center gap-1.5 text-xs sm:text-sm text-[var(--text)]">
                View Last Analysis
                {typeof lastScore === 'number' && (
                  <span
                    className={`font-mono text-[11px] rounded-md border px-1.5 py-0.5 ${
                      isLight
                        ? 'border-[#6d28d9]/20 bg-[#f3ecfa] text-[#6d28d9]'
                        : 'border-white/10 bg-white/[0.06] text-[#d8b4fe]'
                    }`}
                  >
                    {lastScore}/100{lastGrade ? ` · ${lastGrade}` : ''}
                  </span>
                )}
              </span>
            </span>
            <ArrowRight
              className={`h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 ${
                isLight ? 'text-[#d9143f]' : 'text-[#ff526b]'
              }`}
              aria-hidden="true"
            />
          </Link>
        </motion.div>
      )}
    </header>
  );
}
