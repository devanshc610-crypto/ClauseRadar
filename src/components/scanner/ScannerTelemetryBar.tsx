import { motion } from 'framer-motion';
import { Loader2, Radar, Trash2, ArrowRight, Zap, Layers } from 'lucide-react';
import { MagneticButton, WobblyButton } from '../motion';
import { useTheme } from '../../context/ThemeContext';
import { countCharacters, countWords } from '../../lib/analyzer';
import { DEFAULT_MAX_CLAUSES, FAST_MAX_CLAUSES, type SemanticScanMode } from '../../lib/semantic';

export interface ScannerTelemetryBarProps {
  text: string;
  canClear: boolean;
  isScanning: boolean;
  scanMode: SemanticScanMode;
  onScanModeChange: (mode: SemanticScanMode) => void;
  onClear: () => void;
  onAnalyze: () => void;
}

export function ScannerTelemetryBar({
  text,
  canClear,
  isScanning,
  scanMode,
  onScanModeChange,
  onClear,
  onAnalyze,
}: ScannerTelemetryBarProps) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const charCount = countCharacters(text);
  const wordCount = countWords(text);

  return (
    <div
      className={`border-t border-hairline px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${
        isLight ? 'bg-[#f2ecf9]/80' : 'bg-[#090410]/80'
      }`}
    >
      {/* Live counters */}
      <div className="flex flex-wrap items-center gap-3 sm:gap-5">
        <div className="flex items-baseline gap-2" aria-live="polite">
          <span className="font-mono text-sm sm:text-base font-semibold tabular-nums text-[var(--text)]">
            {charCount.toLocaleString()}
          </span>
          <span className="text-[11px] font-heading uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Characters
          </span>
        </div>

        <span
          aria-hidden="true"
          className={`h-4 w-px ${isLight ? 'bg-[#6d28d9]/18' : 'bg-white/10'}`}
        />

        <div className="flex items-baseline gap-2" aria-live="polite">
          <span className="font-mono text-sm sm:text-base font-semibold tabular-nums text-[var(--text)]">
            {wordCount.toLocaleString()}
          </span>
          <span className="text-[11px] font-heading uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Words
          </span>
        </div>

        <span
          className={`hidden xl:inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] ${
            isLight
              ? 'border-[#6d28d9]/18 bg-white/85 text-[#524066]'
              : 'border-white/10 bg-white/[0.04] text-[#9b8cb0]'
          }`}
        >
          Ctrl / ⌘ + Enter
        </span>
      </div>

      {/* Actions + Speed Mode Toggle */}
      <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
        <div
          role="radiogroup"
          aria-label="Analysis depth and speed"
          className={`inline-flex items-center rounded-xl border p-0.5 ${
            isLight
              ? 'border-[#6d28d9]/18 bg-white/85'
              : 'border-[var(--glass-border)] bg-[#0d0716]/80'
          }`}
        >
          {(
            [
              { id: 'fast', label: `Fast · ${FAST_MAX_CLAUSES}`, icon: Zap, tip: `Samples up to ${FAST_MAX_CLAUSES} clauses evenly across all sections (~2.5× faster)` },
              { id: 'full', label: `Full · ${DEFAULT_MAX_CLAUSES}`, icon: Layers, tip: `Deep scan analyzing up to ${DEFAULT_MAX_CLAUSES} clauses` },
            ] as const
          ).map(({ id, label, icon: Icon, tip }) => {
            const active = scanMode === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={isScanning}
                title={tip}
                onClick={() => onScanModeChange(id)}
                className={`relative inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 font-mono text-[10.5px] font-medium whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50 ${
                  active
                    ? 'text-white'
                    : isLight
                      ? 'text-[#524066] hover:text-[#190e24]'
                      : 'text-[#a99cb8] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="scanner-speed-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[10px]"
                    style={{
                      backgroundImage: 'linear-gradient(135deg, var(--brand-a), var(--brand-b))',
                      boxShadow: '0 4px 14px -4px rgba(var(--brand-rgb-b), 0.6)',
                    }}
                  />
                )}
                <Icon className="relative z-10 h-3 w-3" aria-hidden="true" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>

        <WobblyButton
          variant="ghost"
          size="md"
          disabled={!canClear || isScanning}
          onClick={onClear}
          ariaLabel="Clear document text and reset scanner"
          className={
            isLight
              ? '!border-[#6d28d9]/22 !bg-white/85 !text-[#4c3763] hover:!border-[#6d28d9]/45 hover:!bg-white hover:!text-[#190e24]'
              : undefined
          }
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Clear
        </WobblyButton>

        <MagneticButton
          type="button"
          disabled={isScanning}
          onClick={onAnalyze}
          ariaLabel={isScanning ? 'Scanning document locally' : 'Analyze privacy policy'}
          className={`group relative overflow-hidden rounded-xl border border-[#ff526b]/55 bg-gradient-to-br from-[#ff2e4c] via-[#c81d4e] to-[#7b2cbf] px-5 sm:px-6 py-2.5 text-sm font-heading font-semibold tracking-tight !text-white shadow-[0_12px_34px_-12px_rgba(255,46,76,0.75)] transition-all duration-200 hover:shadow-[0_16px_42px_-10px_rgba(255,46,76,0.9),0_0_24px_rgba(157,78,221,0.4)] focus-visible:ring-2 focus-visible:ring-[#ff526b] focus-visible:ring-offset-2 cursor-pointer disabled:cursor-not-allowed ${
            isLight ? 'focus-visible:ring-offset-[#f2ecf9]' : 'focus-visible:ring-offset-[#090410]'
          }`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
          />
          <span className="relative z-10 inline-flex items-center gap-2 text-white">
            {isScanning ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Scanning…
              </>
            ) : (
              <>
                <Radar className="h-4 w-4" aria-hidden="true" />
                Analyze Policy
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </>
            )}
          </span>
        </MagneticButton>
      </div>
    </div>
  );
}
