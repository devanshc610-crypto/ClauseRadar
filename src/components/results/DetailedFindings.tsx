import { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Info,
  Lightbulb,
  Quote,
  Scale,
  Tag,
} from 'lucide-react';
import type { SemanticAnalysisResult, SemanticClauseFinding } from '../../lib/semantic';
import { useTheme } from '../../context/ThemeContext';
import { getSeverityStyles, getStanceBadgeStyles, type SeverityFilter } from './types';

export interface DetailedFindingsProps {
  result: SemanticAnalysisResult;
  activeFilter: SeverityFilter;
  onSelectFilter: (filter: SeverityFilter) => void;
}

interface FilterOption {
  key: SeverityFilter;
  label: string;
  count: number;
  accentHex: string;
}

function ScoreBar({
  label,
  value,
  color,
  isLight,
}: {
  label: string;
  value: number;
  color: string;
  isLight: boolean;
}) {
  const pct = Math.round(value * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between font-mono text-[10px]">
        <span style={{ color: 'var(--text-muted)' }}>{label}</span>
        <span className="tabular-nums font-medium" style={{ color: 'var(--text)' }}>
          {pct}%
        </span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full"
        style={{
          backgroundColor: isLight ? 'rgba(91, 33, 130, 0.11)' : 'rgba(255, 255, 255, 0.07)',
        }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function DetailedFindings({
  result,
  activeFilter,
  onSelectFilter,
}: DetailedFindingsProps) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const severityStyles = getSeverityStyles(theme);
  const stanceBadgeStyles = getStanceBadgeStyles(theme);
  const shouldReduceMotion = useReducedMotion();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const first = result.findings[0];
    return first ? new Set([first.id]) : new Set();
  });

  const filterOptions: FilterOption[] = [
    {
      key: 'all',
      label: 'All',
      count: result.totals.totalFindings,
      accentHex: isLight ? '#6d28d9' : '#c084fc',
    },
    { key: 'high', label: 'High Risk', count: result.totals.high, accentHex: severityStyles.high.hex },
    { key: 'medium', label: 'Medium Risk', count: result.totals.medium, accentHex: severityStyles.medium.hex },
    { key: 'low', label: 'Low Risk', count: result.totals.low, accentHex: severityStyles.low.hex },
    { key: 'safe', label: 'Protective', count: result.totals.safe, accentHex: severityStyles.safe.hex },
    { key: 'uncertain', label: 'Uncertain', count: result.totals.uncertain, accentHex: severityStyles.uncertain.hex },
  ];

  const visibleFindings: SemanticClauseFinding[] = useMemo(() => {
    if (activeFilter === 'all') return result.findings;
    return result.findings.filter((item) => item.riskLevel === activeFilter);
  }, [activeFilter, result.findings]);

  const allVisibleExpanded =
    visibleFindings.length > 0 && visibleFindings.every((item) => expandedIds.has(item.id));

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleAll = () => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (allVisibleExpanded) {
        for (const item of visibleFindings) next.delete(item.id);
      } else {
        for (const item of visibleFindings) next.add(item.id);
      }
      return next;
    });
  };

  return (
    <section
      id="detailed-findings"
      aria-labelledby="detailed-findings-heading"
      className="space-y-5 scroll-mt-24"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="detailed-findings-heading"
            className="font-display text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: 'var(--text)' }}
          >
            Clause-Level Semantic Findings
          </h2>
          <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            Every finding links directly to its verbatim policy excerpt, detected privacy categories,
            raw uncalibrated NLI signals, and transparent scoring reason.
          </p>
        </div>

        {visibleFindings.length > 0 && (
          <button
            type="button"
            onClick={handleToggleAll}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer"
            style={{
              borderColor: isLight ? 'rgba(91, 33, 130, 0.2)' : 'rgba(192, 132, 252, 0.22)',
              backgroundColor: isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(20, 10, 28, 0.72)',
              color: 'var(--text-muted)',
            }}
          >
            {allVisibleExpanded ? (
              <>
                <ChevronsDownUp className="h-3.5 w-3.5" aria-hidden="true" />
                Collapse all
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                Expand all
              </>
            )}
          </button>
        )}
      </div>

      {/* Animated severity filter pills */}
      <div
        role="tablist"
        aria-label="Filter semantic findings by risk level"
        className="flex flex-wrap items-center gap-2 rounded-2xl border p-2"
        style={{
          borderColor: isLight ? 'rgba(91, 33, 130, 0.14)' : 'rgba(192, 132, 252, 0.16)',
          backgroundColor: isLight ? 'rgba(238, 231, 247, 0.82)' : 'rgba(8, 4, 13, 0.78)',
        }}
      >
        {filterOptions.map((option) => {
          const isActive = activeFilter === option.key;
          return (
            <motion.button
              key={option.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="findings-list-panel"
              onClick={() => onSelectFilter(option.key)}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
              className="relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-heading text-xs font-medium transition-colors sm:text-sm cursor-pointer"
              style={{
                color: isActive ? 'var(--text)' : 'var(--text-muted)',
              }}
            >
              {isActive && (
                <motion.span
                  layoutId="results-severity-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl border"
                  style={{
                    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.96)' : 'rgba(38, 16, 56, 0.92)',
                    borderColor: `${option.accentHex}75`,
                    boxShadow: isLight
                      ? `0 6px 16px -8px ${option.accentHex}66`
                      : `0 8px 22px -10px ${option.accentHex}88`,
                  }}
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                {option.key !== 'all' && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: option.accentHex }}
                    aria-hidden="true"
                  />
                )}
                <span>{option.label}</span>
                <span
                  className="rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums"
                  style={{
                    backgroundColor: isActive
                      ? isLight
                        ? 'rgba(91, 33, 130, 0.08)'
                        : 'rgba(4, 2, 8, 0.58)'
                      : isLight
                        ? 'rgba(91, 33, 130, 0.06)'
                        : 'rgba(255, 255, 255, 0.06)',
                    color: isActive ? option.accentHex : 'var(--text-muted)',
                  }}
                >
                  {option.count}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Findings List */}
      <div id="findings-list-panel" role="tabpanel" className="space-y-3">
        {visibleFindings.length === 0 ? (
          <div className="glass-panel rounded-2xl px-6 py-10 text-center sm:px-10">
            <span
              className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border"
              style={{
                borderColor: isLight ? 'rgba(109, 40, 217, 0.25)' : 'rgba(192, 132, 252, 0.25)',
                backgroundColor: isLight ? 'rgba(109, 40, 217, 0.08)' : 'rgba(157, 78, 221, 0.1)',
                color: isLight ? '#6d28d9' : '#c084fc',
              }}
            >
              <Info className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="font-heading text-base font-semibold" style={{ color: 'var(--text)' }}>
              No {activeFilter === 'all' ? '' : `${severityStyles[activeFilter].label} `}clauses in this view
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm" style={{ color: 'var(--text-muted)' }}>
              {activeFilter === 'all'
                ? 'No substantive clauses were segmented from the input document.'
                : 'None of the evaluated policy clauses landed in this classification tier.'}
            </p>
            {activeFilter !== 'all' && result.totals.totalFindings > 0 && (
              <button
                type="button"
                onClick={() => onSelectFilter('all')}
                className="mt-5 inline-flex items-center rounded-xl border px-4 py-2 font-heading text-xs font-medium transition-colors cursor-pointer"
                style={{
                  borderColor: isLight ? 'rgba(109, 40, 217, 0.3)' : 'rgba(192, 132, 252, 0.3)',
                  backgroundColor: isLight ? 'rgba(109, 40, 217, 0.08)' : 'rgba(157, 78, 221, 0.12)',
                  color: 'var(--text)',
                }}
              >
                Show all {result.totals.totalFindings} clauses
              </button>
            )}
          </div>
        ) : (
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleFindings.map((item) => {
              const isExpanded = expandedIds.has(item.id);
              const style = severityStyles[item.riskLevel];
              const stanceStyle = stanceBadgeStyles[item.stance];
              const scorePct = Math.round(item.modelScore * 100);

              return (
                <motion.article
                  key={item.id}
                  layout={!shouldReduceMotion}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-panel group/finding relative overflow-hidden rounded-2xl transition-colors"
                  style={{
                    borderColor: isExpanded ? style.activeBorder : style.border,
                    boxShadow: isExpanded
                      ? isLight
                        ? `0 14px 34px -18px ${style.glow}, inset 0 1px 0 rgba(255,255,255,0.9)`
                        : `0 20px 50px -24px ${style.glow}, inset 0 1px 0 rgba(255,255,255,0.06)`
                      : undefined,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-0 top-0 bottom-0 w-[2px] transition-opacity duration-250 ${
                      isExpanded ? 'opacity-100' : 'opacity-0 group-hover/finding:opacity-80'
                    }`}
                    style={{ backgroundColor: style.hex }}
                  />

                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isExpanded}
                    aria-controls={`finding-panel-${item.id}`}
                    className={`flex w-full items-start justify-between gap-3 px-4 py-4 text-left transition-colors sm:px-6 cursor-pointer ${
                      isLight ? 'hover:bg-[#5b2182]/[0.03]' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="min-w-0 space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium"
                          style={{ color: style.hex, backgroundColor: style.dimBg, borderColor: style.border }}
                        >
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: style.hex }} aria-hidden="true" />
                          {item.riskLabel}
                        </span>

                        <span
                          className="inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-medium"
                          style={{ color: stanceStyle.color, backgroundColor: stanceStyle.bg, borderColor: stanceStyle.border }}
                        >
                          {item.stanceLabel}
                        </span>

                        <span
                          className="rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-medium"
                          style={{
                            borderColor: isLight ? 'rgba(109, 40, 217, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                            backgroundColor: isLight ? 'rgba(109, 40, 217, 0.06)' : 'rgba(255, 255, 255, 0.04)',
                            color: isLight ? '#5b21b6' : '#d8b4fe',
                          }}
                        >
                          {item.primaryCategoryLabel}
                        </span>

                        {item.categories.length > 1 && (
                          <span className="font-mono text-[10px]" style={{ color: 'var(--text-faint)' }}>
                            +{item.categories.length - 1} more
                          </span>
                        )}
                      </div>

                      <p
                        className="line-clamp-2 font-mono text-xs sm:text-[13px] leading-relaxed"
                        style={{ color: 'var(--text)' }}
                      >
                        &ldquo;{item.excerpt}&rdquo;
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
                      <span
                        className="rounded-lg border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums"
                        style={{
                          borderColor: isLight ? 'rgba(91, 33, 130, 0.14)' : 'rgba(255, 255, 255, 0.1)',
                          backgroundColor: isLight ? 'rgba(255, 255, 255, 0.9)' : 'rgba(6, 3, 11, 0.78)',
                          color: style.hex,
                        }}
                      >
                        {item.scoreDelta > 0 ? `+${item.scoreDelta}` : item.scoreDelta} pts
                      </span>
                      <span
                        className="rounded-lg border px-2 py-0.5 font-mono text-[10.5px] tabular-nums"
                        style={{
                          borderColor: isLight ? 'rgba(91, 33, 130, 0.12)' : 'rgba(255, 255, 255, 0.1)',
                          backgroundColor: isLight ? 'rgba(91, 33, 130, 0.05)' : 'rgba(255, 255, 255, 0.04)',
                          color: 'var(--text-muted)',
                        }}
                        title="Raw uncalibrated NLI model score (not a calibrated probability)"
                      >
                        NLI {scorePct}%
                      </span>
                      <ChevronDown
                        className={`h-4.5 w-4.5 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                        style={{ color: isExpanded ? 'var(--text)' : 'var(--text-muted)' }}
                        aria-hidden="true"
                      />
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id={`finding-panel-${item.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div
                          className="space-y-4 border-t px-4 py-5 sm:px-6"
                          style={{
                            borderColor: isLight ? 'rgba(91, 33, 130, 0.1)' : 'rgba(255, 255, 255, 0.08)',
                            backgroundColor: isLight ? 'rgba(248, 244, 252, 0.85)' : 'rgba(6, 3, 11, 0.56)',
                          }}
                        >
                          {/* Verbatim excerpt */}
                          <div className="space-y-1.5">
                            <h4
                              className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em]"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              <Quote className="h-3.5 w-3.5" style={{ color: style.hex }} aria-hidden="true" />
                              Original Policy Excerpt
                              {item.heading && (
                                <span
                                  className="ml-auto normal-case tracking-normal"
                                  style={{ color: 'var(--text-faint)' }}
                                >
                                  Section: {item.heading}
                                </span>
                              )}
                            </h4>
                            <blockquote
                              className="rounded-xl border-l-2 px-4 py-3 font-mono text-xs leading-relaxed sm:text-[13px]"
                              style={{
                                borderLeftColor: style.hex,
                                backgroundColor: isLight ? 'rgba(255, 255, 255, 0.94)' : 'rgba(18, 9, 28, 0.82)',
                                color: 'var(--text)',
                                boxShadow: isLight ? '0 2px 10px -4px rgba(45, 18, 64, 0.1)' : 'none',
                              }}
                            >
                              {item.excerpt}
                            </blockquote>
                          </div>

                          {/* Multi-label privacy categories */}
                          {item.categories.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              <Tag
                                className="h-3.5 w-3.5"
                                style={{ color: isLight ? '#6d28d9' : '#c084fc' }}
                                aria-hidden="true"
                              />
                              <span
                                className="font-mono text-[10.5px] uppercase tracking-[0.12em]"
                                style={{ color: 'var(--text-faint)' }}
                              >
                                Detected Categories:
                              </span>
                              {item.categories.map((cat) => (
                                <span
                                  key={cat.category}
                                  className="rounded-lg border px-2.5 py-1 font-mono text-[11px]"
                                  style={{
                                    borderColor: isLight ? 'rgba(109, 40, 217, 0.24)' : 'rgba(192, 132, 252, 0.25)',
                                    backgroundColor: isLight ? 'rgba(109, 40, 217, 0.08)' : 'rgba(157, 78, 221, 0.12)',
                                    color: isLight ? '#3b0764' : '#e2d5f0',
                                  }}
                                >
                                  {cat.label}{' '}
                                  <span style={{ color: 'var(--text-muted)' }}>
                                    ({Math.round(cat.score * 100)}%)
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Contextual Explanation & Classification Reason */}
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            <div
                              className="rounded-xl border p-4"
                              style={{
                                borderColor: isLight ? 'rgba(91, 33, 130, 0.12)' : 'rgba(255, 255, 255, 0.08)',
                                backgroundColor: isLight ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.025)',
                              }}
                            >
                              <h4
                                className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em]"
                                style={{ color: isLight ? '#5b21b6' : '#c084fc' }}
                              >
                                <Lightbulb
                                  className="h-3.5 w-3.5"
                                  style={{ color: isLight ? '#b45309' : '#ffb020' }}
                                  aria-hidden="true"
                                />
                                Contextual Explanation
                              </h4>
                              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                                {item.explanation}
                              </p>
                            </div>

                            <div
                              className="rounded-xl border p-4"
                              style={{
                                borderColor: isLight ? 'rgba(91, 33, 130, 0.12)' : 'rgba(255, 255, 255, 0.08)',
                                backgroundColor: isLight ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.025)',
                              }}
                            >
                              <h4
                                className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em]"
                                style={{ color: isLight ? '#5b21b6' : '#c084fc' }}
                              >
                                <Scale
                                  className="h-3.5 w-3.5"
                                  style={{ color: isLight ? '#047857' : '#34e5a6' }}
                                  aria-hidden="true"
                                />
                                Reason for Classification
                              </h4>
                              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                                {item.reason}
                              </p>
                            </div>
                          </div>

                          {/* Raw uncalibrated NLI stance scores */}
                          {item.stanceScores && (
                            <div
                              className="rounded-xl border p-4 space-y-2.5"
                              style={{
                                borderColor: isLight ? 'rgba(91, 33, 130, 0.12)' : 'rgba(255, 255, 255, 0.07)',
                                backgroundColor: isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(13, 6, 22, 0.78)',
                              }}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4
                                  className="font-mono text-[10.5px] uppercase tracking-[0.14em]"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  Raw NLI Entailment Signals (Uncalibrated)
                                </h4>
                                <span className="font-mono text-[10px]" style={{ color: 'var(--text-faint)' }}>
                                  Relative model outputs — not probabilities
                                </span>
                              </div>
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <ScoreBar
                                  label="Risky / Active Practice"
                                  value={item.stanceScores.activePractice.entailment}
                                  color={isLight ? '#be123c' : '#ff3b5c'}
                                  isLight={isLight}
                                />
                                <ScoreBar
                                  label="Protective / Negated"
                                  value={item.stanceScores.protective.entailment}
                                  color={isLight ? '#047857' : '#34e5a6'}
                                  isLight={isLight}
                                />
                                <ScoreBar
                                  label="Conditional / Ambiguous"
                                  value={item.stanceScores.conditional.contradiction}
                                  color={isLight ? '#b45309' : '#ffb020'}
                                  isLight={isLight}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
