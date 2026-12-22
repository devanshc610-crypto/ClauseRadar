import { useEffect, useState } from 'react';
import { motion, AnimatePresence, animate, useReducedMotion } from 'framer-motion';
import { Calculator, ChevronDown, Minus, Plus, Equal, GitCompare } from 'lucide-react';
import { SCORE_WEIGHTS, type SemanticAnalysisResult } from '../../lib/semantic';
import { useTheme } from '../../context/ThemeContext';
import { TextReveal } from '../motion';
import { getGradePalette } from './types';

export interface ScoreHeroPanelProps {
  result: SemanticAnalysisResult;
}

const GAUGE_SIZE = 236;
const STROKE_WIDTH = 14;
const RADIUS = (GAUGE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function ScoreHeroPanel({ result }: ScoreHeroPanelProps) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const shouldReduceMotion = useReducedMotion();
  const [displayScore, setDisplayScore] = useState<number>(
    shouldReduceMotion ? result.score : 0
  );
  const [formulaOpen, setFormulaOpen] = useState(true);

  const palette = getGradePalette(theme)[result.gradeInfo.color];
  const targetOffset = CIRCUMFERENCE * (1 - result.score / 100);
  const bonusIsCapped = result.breakdown.protectiveBonusRaw > result.breakdown.protectiveBonusCap;

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayScore(result.score);
      return;
    }

    const controls = animate(0, result.score, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayScore(Math.round(latest)),
    });

    return () => controls.stop();
  }, [result.id, result.score, shouldReduceMotion]);

  return (
    <section
      aria-labelledby="risk-score-heading"
      className="glass-panel-strong relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10"
    >
      {/* Dynamic aura matching grade color */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full blur-3xl transition-colors duration-500"
        style={{
          background: `radial-gradient(circle, ${palette.glow}, transparent 70%)`,
          opacity: isLight ? 0.55 : 0.45,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-28 h-72 w-72 rounded-full blur-3xl"
        style={{
          background: isLight
            ? 'radial-gradient(circle, rgba(109, 40, 217, 0.14), rgba(190, 18, 60, 0.08) 55%, transparent 72%)'
            : 'radial-gradient(circle, rgba(157, 78, 221, 0.28), rgba(59, 11, 30, 0.22) 55%, transparent 72%)',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
        {/* Circular SVG Gauge */}
        <div className="flex flex-col items-center justify-center">
          <div
            className="relative flex items-center justify-center"
            style={{ width: GAUGE_SIZE, height: GAUGE_SIZE }}
            role="img"
            aria-label={`Evidence-based privacy risk score ${result.score} out of 100, Grade ${result.gradeInfo.grade}: ${result.gradeInfo.verdict}`}
          >
            <div
              aria-hidden="true"
              className="absolute inset-6 rounded-full"
              style={{
                background: isLight
                  ? 'radial-gradient(circle at center, rgba(255, 255, 255, 0.98) 0%, rgba(242, 235, 250, 0.95) 78%)'
                  : 'radial-gradient(circle at center, rgba(16, 8, 24, 0.94) 0%, rgba(4, 2, 8, 0.98) 76%)',
                boxShadow: isLight
                  ? `inset 0 2px 14px rgba(91, 33, 130, 0.08), 0 12px 32px -14px ${palette.glow}`
                  : `inset 0 0 32px rgba(0, 0, 0, 0.85), 0 0 46px -12px ${palette.glow}`,
              }}
            />

            <svg
              width={GAUGE_SIZE}
              height={GAUGE_SIZE}
              viewBox={`0 0 ${GAUGE_SIZE} ${GAUGE_SIZE}`}
              className="relative z-10 -rotate-90"
            >
              <defs>
                <filter
                  id={`score-glow-${result.id}`}
                  x="-30%"
                  y="-30%"
                  width="160%"
                  height="160%"
                >
                  <feDropShadow
                    dx="0"
                    dy="0"
                    stdDeviation={isLight ? '2.5' : '5.5'}
                    floodColor={palette.hex}
                    floodOpacity={isLight ? '0.35' : '0.7'}
                  />
                </filter>
              </defs>

              <circle
                cx={GAUGE_SIZE / 2}
                cy={GAUGE_SIZE / 2}
                r={RADIUS + 6}
                fill="none"
                stroke={isLight ? 'rgba(91, 33, 130, 0.18)' : 'rgba(192, 132, 252, 0.16)'}
                strokeWidth="1"
                strokeDasharray="3 6"
              />
              <circle
                cx={GAUGE_SIZE / 2}
                cy={GAUGE_SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={isLight ? 'rgba(91, 33, 130, 0.1)' : 'rgba(255, 255, 255, 0.08)'}
                strokeWidth={STROKE_WIDTH}
              />
              <motion.circle
                key={result.id}
                cx={GAUGE_SIZE / 2}
                cy={GAUGE_SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={palette.hex}
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                initial={
                  shouldReduceMotion
                    ? { strokeDashoffset: targetOffset }
                    : { strokeDashoffset: CIRCUMFERENCE }
                }
                animate={{ strokeDashoffset: targetOffset }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                filter={`url(#score-glow-${result.id})`}
              />
            </svg>

            <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center text-center">
              <span
                className="font-mono text-[10px] uppercase tracking-[0.2em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Semantic Score
              </span>
              <span
                className="font-display text-6xl font-bold leading-none tabular-nums tracking-tight sm:text-[68px]"
                style={{
                  color: isLight ? '#190e24' : '#f4eff8',
                  textShadow: isLight ? 'none' : `0 0 28px ${palette.glow}`,
                }}
              >
                {displayScore}
              </span>
              <span className="mt-1 font-mono text-xs" style={{ color: 'var(--text-faint)' }}>
                / 100
              </span>
            </div>
          </div>
        </div>

        {/* Verdict & evidence-based formula breakdown */}
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border font-display text-2xl font-bold sm:h-14 sm:w-14 sm:text-3xl"
              style={{
                color: palette.hex,
                backgroundColor: palette.dimBg,
                borderColor: palette.border,
                boxShadow: isLight ? 'none' : `0 0 24px -8px ${palette.glow}`,
              }}
              aria-label={`Grade ${result.gradeInfo.grade}`}
            >
              {result.gradeInfo.grade}
            </span>

            <div className="min-w-0">
              <p
                className="font-mono text-[11px] uppercase tracking-[0.18em]"
                style={{ color: 'var(--text-muted)' }}
              >
                Evidence-Based Privacy Risk Grade
              </p>
              <TextReveal
                as="h2"
                text={result.gradeInfo.verdict}
                mode="words"
                stagger={0.04}
                className="font-display text-2xl font-bold leading-tight sm:text-3xl"
              />
              <span id="risk-score-heading" className="sr-only">
                Overall Privacy Risk Score: {result.score} out of 100, Grade {result.gradeInfo.grade}
              </span>
            </div>
          </div>

          <p
            className="max-w-2xl text-sm leading-relaxed sm:text-[15px]"
            style={{ color: 'var(--text-muted)' }}
          >
            {result.verdictSentence}
          </p>

          {/* Legacy keyword baseline comparison pill */}
          <div
            className="inline-flex flex-wrap items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs"
            style={{
              borderColor: isLight ? 'rgba(91, 33, 130, 0.16)' : 'rgba(255, 255, 255, 0.1)',
              backgroundColor: isLight ? 'rgba(255, 255, 255, 0.78)' : 'rgba(14, 7, 22, 0.76)',
            }}
          >
            <GitCompare
              className="h-3.5 w-3.5 shrink-0"
              style={{ color: isLight ? '#6d28d9' : '#c084fc' }}
              aria-hidden="true"
            />
            <span style={{ color: 'var(--text-muted)' }}>Legacy Keyword Baseline:</span>
            <span className="font-mono font-semibold" style={{ color: 'var(--text)' }}>
              {result.baselineComparison.score}/100 ({result.baselineComparison.grade})
            </span>
            <span className="font-mono text-[10.5px]" style={{ color: 'var(--text-faint)' }}>
              ({result.baselineComparison.highHits}H · {result.baselineComparison.mediumHits}M · {result.baselineComparison.safeHits}P raw keyword hits — comparison only)
            </span>
          </div>

          {/* Collapsible Score Formula Breakdown */}
          <div
            className="rounded-2xl border p-3.5 sm:p-4"
            style={{
              borderColor: isLight ? 'rgba(91, 33, 130, 0.16)' : 'rgba(192, 132, 252, 0.16)',
              backgroundColor: isLight ? 'rgba(248, 244, 252, 0.88)' : 'rgba(7, 3, 11, 0.72)',
            }}
          >
            <button
              type="button"
              onClick={() => setFormulaOpen((open) => !open)}
              aria-expanded={formulaOpen}
              aria-controls="score-formula-panel"
              className="flex w-full items-center justify-between gap-2 text-left text-xs font-medium transition-colors cursor-pointer"
              style={{ color: 'var(--text)' }}
            >
              <span
                className="inline-flex items-center gap-2 font-mono uppercase tracking-[0.14em]"
                style={{ color: isLight ? '#5b21b6' : '#c084fc' }}
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                Evidence-Based Rubric Breakdown
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  formulaOpen ? 'rotate-180' : ''
                }`}
                style={{ color: 'var(--text-muted)' }}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence initial={false}>
              {formulaOpen && (
                <motion.div
                  id="score-formula-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
                    <div
                      className="rounded-xl border px-2.5 py-2.5 sm:px-3"
                      style={{
                        borderColor: isLight ? 'rgba(91, 33, 130, 0.14)' : 'rgba(255, 255, 255, 0.08)',
                        backgroundColor: isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.03)',
                      }}
                    >
                      <span
                        className="block whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.06em] sm:text-[10px]"
                        style={{ color: 'var(--text-faint)' }}
                      >
                        Base
                      </span>
                      <span
                        className="mt-1 block font-mono text-lg font-semibold tabular-nums"
                        style={{ color: 'var(--text)' }}
                      >
                        {result.breakdown.baseScore}
                      </span>
                    </div>

                    <div
                      className="rounded-xl border px-2.5 py-2.5 sm:px-3"
                      style={{
                        borderColor: isLight ? 'rgba(217, 20, 63, 0.24)' : 'rgba(255, 59, 92, 0.24)',
                        backgroundColor: isLight ? 'rgba(217, 20, 63, 0.07)' : 'rgba(255, 59, 92, 0.08)',
                      }}
                    >
                      <span
                        className="flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.06em] sm:text-[10px]"
                        style={{ color: isLight ? '#9f1239' : '#ff8fa3' }}
                      >
                        <Minus className="h-3 w-3 shrink-0" aria-hidden="true" />
                        High
                      </span>
                      <span
                        className="mt-1 block font-mono text-lg font-semibold tabular-nums"
                        style={{ color: isLight ? '#be123c' : '#ff3b5c' }}
                      >
                        −{result.breakdown.highPenalty}
                      </span>
                      <span className="block font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {result.totals.high} × {Math.abs(SCORE_WEIGHTS.high)}
                      </span>
                    </div>

                    <div
                      className="rounded-xl border px-2.5 py-2.5 sm:px-3"
                      style={{
                        borderColor: isLight ? 'rgba(180, 83, 9, 0.24)' : 'rgba(255, 176, 32, 0.24)',
                        backgroundColor: isLight ? 'rgba(180, 83, 9, 0.07)' : 'rgba(255, 176, 32, 0.08)',
                      }}
                    >
                      <span
                        className="flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.06em] sm:text-[10px]"
                        style={{ color: isLight ? '#92400e' : '#ffd180' }}
                      >
                        <Minus className="h-3 w-3 shrink-0" aria-hidden="true" />
                        Medium
                      </span>
                      <span
                        className="mt-1 block font-mono text-lg font-semibold tabular-nums"
                        style={{ color: isLight ? '#b45309' : '#ffb020' }}
                      >
                        −{result.breakdown.mediumPenalty}
                      </span>
                      <span className="block font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {result.totals.medium} × {Math.abs(SCORE_WEIGHTS.medium)}
                      </span>
                    </div>

                    <div
                      className="rounded-xl border px-2.5 py-2.5 sm:px-3"
                      style={{
                        borderColor: isLight ? 'rgba(109, 40, 217, 0.24)' : 'rgba(167, 139, 250, 0.24)',
                        backgroundColor: isLight ? 'rgba(109, 40, 217, 0.07)' : 'rgba(167, 139, 250, 0.08)',
                      }}
                    >
                      <span
                        className="flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.06em] sm:text-[10px]"
                        style={{ color: isLight ? '#5b21b6' : '#c4b5fd' }}
                      >
                        <Minus className="h-3 w-3 shrink-0" aria-hidden="true" />
                        Low
                      </span>
                      <span
                        className="mt-1 block font-mono text-lg font-semibold tabular-nums"
                        style={{ color: isLight ? '#6d28d9' : '#a78bfa' }}
                      >
                        −{result.breakdown.lowPenalty}
                      </span>
                      <span className="block font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {result.totals.low} × {Math.abs(SCORE_WEIGHTS.low)}
                      </span>
                    </div>

                    <div
                      className="rounded-xl border px-2.5 py-2.5 sm:px-3"
                      style={{
                        borderColor: isLight ? 'rgba(4, 120, 87, 0.24)' : 'rgba(52, 229, 166, 0.24)',
                        backgroundColor: isLight ? 'rgba(4, 120, 87, 0.07)' : 'rgba(52, 229, 166, 0.08)',
                      }}
                    >
                      <span
                        className="flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.06em] sm:text-[10px]"
                        style={{ color: isLight ? '#065f46' : '#80f1c8' }}
                      >
                        <Plus className="h-3 w-3 shrink-0" aria-hidden="true" />
                        Protective
                      </span>
                      <span
                        className="mt-1 block font-mono text-lg font-semibold tabular-nums"
                        style={{ color: isLight ? '#047857' : '#34e5a6' }}
                      >
                        +{result.breakdown.protectiveBonus}
                      </span>
                      <span className="block font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {bonusIsCapped
                          ? `Cap +${result.breakdown.protectiveBonusCap} (raw +${result.breakdown.protectiveBonusRaw})`
                          : `${result.totals.safe} × ${SCORE_WEIGHTS.safe} (cap +${result.breakdown.protectiveBonusCap})`}
                      </span>
                    </div>

                    <div
                      className="rounded-xl border px-2.5 py-2.5 sm:px-3"
                      style={{ borderColor: palette.border, backgroundColor: palette.dimBg }}
                    >
                      <span
                        className="flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.06em] sm:text-[10px]"
                        style={{ color: palette.hex }}
                      >
                        <Equal className="h-3 w-3 shrink-0" aria-hidden="true" />
                        Final
                      </span>
                      <span
                        className="mt-1 block font-mono text-lg font-bold tabular-nums"
                        style={{ color: isLight ? '#190e24' : '#f4eff8' }}
                      >
                        {result.score}/100
                      </span>
                      <span className="block font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {result.totals.uncertain} uncertain (0 pts)
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
