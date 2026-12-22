import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3, EyeOff, Info, Layers, ShieldAlert } from 'lucide-react';
import type { SemanticAnalysisResult } from '../../lib/semantic';
import { useTheme } from '../../context/ThemeContext';
import { getSeverityStyles, type SeverityKey } from './types';

export interface SignalDistributionProps {
  result: SemanticAnalysisResult;
}

function pct(count: number, total: number): number {
  if (total <= 0 || count <= 0) return 0;
  return (count / total) * 100;
}

export function SignalDistribution({ result }: SignalDistributionProps) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const severityStyles = getSeverityStyles(theme);
  const shouldReduceMotion = useReducedMotion();
  const total = result.totals.totalClauses;

  const series: Array<{ key: SeverityKey; label: string; count: number; pct: number }> = [
    { key: 'high', label: 'High Risk', count: result.totals.high, pct: pct(result.totals.high, total) },
    { key: 'medium', label: 'Medium Risk', count: result.totals.medium, pct: pct(result.totals.medium, total) },
    { key: 'low', label: 'Low Risk', count: result.totals.low, pct: pct(result.totals.low, total) },
    { key: 'safe', label: 'Protective', count: result.totals.safe, pct: pct(result.totals.safe, total) },
    { key: 'uncertain', label: 'Uncertain', count: result.totals.uncertain, pct: pct(result.totals.uncertain, total) },
  ];

  const disclosedCategories = result.categorySummary.filter((c) => c.disclosed);

  return (
    <section aria-labelledby="signal-distribution-heading" className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Risk Distribution Bars */}
        <div className="glass-panel rounded-2xl p-5 sm:p-6 lg:col-span-6">
          <h2
            id="signal-distribution-heading"
            className="flex items-center gap-2 font-display text-xl font-bold tracking-tight"
            style={{ color: 'var(--text)' }}
          >
            <BarChart3
              className="h-5 w-5"
              style={{ color: isLight ? '#6d28d9' : '#c084fc' }}
              aria-hidden="true"
            />
            Clause Classification Distribution
          </h2>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            Across{' '}
            <span className="font-mono font-semibold" style={{ color: 'var(--text)' }}>
              {total}
            </span>{' '}
            evaluated {total === 1 ? 'clause' : 'clauses'} ({disclosedCategories.length} of 10 privacy categories disclosed).
          </p>

          {/* Stacked bar */}
          <div
            className="mt-5 flex h-3.5 w-full overflow-hidden rounded-full border"
            style={{
              borderColor: isLight ? 'rgba(91, 33, 130, 0.14)' : 'rgba(255, 255, 255, 0.1)',
              backgroundColor: isLight ? 'rgba(91, 33, 130, 0.06)' : 'rgba(255, 255, 255, 0.04)',
            }}
          >
            {total === 0 ? (
              <div
                className="h-full w-full"
                style={{ backgroundColor: isLight ? 'rgba(91, 33, 130, 0.08)' : 'rgba(255, 255, 255, 0.06)' }}
              />
            ) : (
              series
                .filter((s) => s.count > 0)
                .map((s) => {
                  const style = severityStyles[s.key];
                  return (
                    <motion.div
                      key={s.key}
                      className="h-full first:rounded-l-full last:rounded-r-full"
                      style={{
                        backgroundColor: style.hex,
                        boxShadow: isLight ? 'none' : `0 0 12px ${style.glow}`,
                      }}
                      initial={shouldReduceMotion ? { width: `${s.pct}%` } : { width: '0%' }}
                      animate={{ width: `${s.pct}%` }}
                      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                    />
                  );
                })
            )}
          </div>

          <div className="mt-5 space-y-3">
            {series.map((s, idx) => {
              const style = severityStyles[s.key];
              const rounded = s.pct.toFixed(s.pct > 0 && s.pct < 1 ? 1 : 0);
              return (
                <div key={s.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium" style={{ color: 'var(--text)' }}>
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: style.hex }} aria-hidden="true" />
                      {s.label}
                    </span>
                    <span className="font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      <strong style={{ color: 'var(--text)' }}>{s.count}</strong> · {rounded}%
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full"
                    style={{
                      backgroundColor: isLight ? 'rgba(91, 33, 130, 0.09)' : 'rgba(255, 255, 255, 0.06)',
                    }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: style.hex }}
                      initial={shouldReduceMotion ? { width: `${s.pct}%` } : { width: '0%' }}
                      animate={{ width: `${s.pct}%` }}
                      transition={{ duration: 0.65, delay: shouldReduceMotion ? 0 : idx * 0.05 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: 10-Category Coverage & Undisclosed Categories */}
        <div className="glass-panel rounded-2xl p-5 sm:p-6 lg:col-span-6 space-y-4">
          <div>
            <h3
              className="flex items-center gap-2 font-display text-lg font-bold tracking-tight"
              style={{ color: 'var(--text)' }}
            >
              <Layers
                className="h-4.5 w-4.5"
                style={{ color: isLight ? '#6d28d9' : '#c084fc' }}
                aria-hidden="true"
              />
              Privacy Practice Coverage (10 Categories)
            </h3>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              Clauses may carry multiple privacy practice labels simultaneously.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {result.categorySummary.map((cat) => (
              <div
                key={cat.category}
                className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
                style={
                  cat.disclosed
                    ? {
                        borderColor: isLight ? 'rgba(109, 40, 217, 0.24)' : 'rgba(192, 132, 252, 0.26)',
                        backgroundColor: isLight ? 'rgba(109, 40, 217, 0.06)' : 'rgba(22, 10, 34, 0.72)',
                        color: 'var(--text)',
                      }
                    : {
                        borderColor: isLight ? 'rgba(91, 33, 130, 0.1)' : 'rgba(255, 255, 255, 0.07)',
                        backgroundColor: isLight ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.02)',
                        color: 'var(--text-faint)',
                      }
                }
              >
                <span className="truncate font-medium">{cat.label}</span>
                {cat.disclosed ? (
                  <span
                    className="shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums font-medium"
                    style={{
                      backgroundColor: isLight ? 'rgba(109, 40, 217, 0.12)' : 'rgba(255, 255, 255, 0.09)',
                      color: isLight ? '#5b21b6' : '#d8b4fe',
                    }}
                  >
                    {cat.clauseCount}
                  </span>
                ) : (
                  <span
                    className="shrink-0 inline-flex items-center gap-1 font-mono text-[10px]"
                    style={{ color: 'var(--text-faint)' }}
                  >
                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                    Not disclosed
                  </span>
                )}
              </div>
            ))}
          </div>

          {result.undisclosedCategories.length > 0 && (
            <p
              className="text-[11px] leading-relaxed border-t pt-3"
              style={{
                borderColor: isLight ? 'rgba(91, 33, 130, 0.1)' : 'rgba(255, 255, 255, 0.07)',
                color: 'var(--text-muted)',
              }}
            >
              <strong className="font-semibold" style={{ color: 'var(--text)' }}>
                Undisclosed ≠ Safe:
              </strong>{' '}
              {result.undisclosedCategories.length}{' '}
              {result.undisclosedCategories.length === 1 ? 'category was' : 'categories were'}{' '}
              not clearly mentioned in the analyzed clauses. Absence of disclosure never implies the practice does not occur.
            </p>
          )}
        </div>
      </div>

      {/* Honest Model Provenance & Raw Score Disclaimer */}
      <aside
        aria-label="Model provenance and score interpretation disclaimer"
        className="glass-panel rounded-2xl p-4 sm:px-5"
        style={{
          borderColor: isLight ? 'rgba(109, 40, 217, 0.22)' : 'rgba(167, 139, 250, 0.24)',
          backgroundColor: isLight ? 'rgba(243, 237, 252, 0.85)' : 'rgba(18, 9, 28, 0.65)',
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
          <span
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
            style={{
              borderColor: isLight ? 'rgba(109, 40, 217, 0.28)' : 'rgba(167, 139, 250, 0.32)',
              backgroundColor: isLight ? 'rgba(109, 40, 217, 0.1)' : 'rgba(167, 139, 250, 0.12)',
              color: isLight ? '#6d28d9' : '#a78bfa',
            }}
          >
            <Info className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="space-y-1.5 text-xs leading-relaxed sm:text-[13px]" style={{ color: 'var(--text-muted)' }}>
            <p>
              <strong className="font-semibold" style={{ color: 'var(--text)' }}>
                Model Provenance &amp; Scores:
              </strong>{' '}
              {result.model.scoreDisclaimer} License:{' '}
              <span className="font-mono font-medium" style={{ color: 'var(--text)' }}>
                {result.model.license}
              </span>{' '}
              (upstream{' '}
              <span className="font-mono font-medium" style={{ color: 'var(--text)' }}>
                {result.model.upstreamId}
              </span>
              ).
            </p>
            <p className="flex items-start gap-1.5">
              <ShieldAlert
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                style={{ color: isLight ? '#b45309' : '#ffb020' }}
                aria-hidden="true"
              />
              <span>
                Educational &amp; research privacy analysis — not legal advice. 100% of policy text
                was processed locally inside your browser Web Worker.
                {result.truncatedClauseCount > 0
                  ? ` Note: ${result.truncatedClauseCount} additional clauses were skipped to stay within the 60-clause browser safety cap.`
                  : ''}
              </span>
            </p>
          </div>
        </div>
      </aside>
    </section>
  );
}
