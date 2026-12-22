import { AlertTriangle, AlertOctagon, Info, ShieldCheck, HelpCircle } from 'lucide-react';
import { SCORE_WEIGHTS, type SemanticAnalysisResult } from '../../lib/semantic';
import { useTheme } from '../../context/ThemeContext';
import { TiltCard } from '../motion';
import { getSeverityStyles, type SeverityFilter, type SeverityKey } from './types';

export interface SeverityBucketsProps {
  result: SemanticAnalysisResult;
  activeFilter: SeverityFilter;
  onSelectFilter: (filter: SeverityFilter) => void;
}

interface BucketConfig {
  key: SeverityKey;
  title: string;
  count: number;
  icon: typeof AlertOctagon;
  subtitle: string;
  footerNote: string;
}

export function SeverityBuckets({
  result,
  activeFilter,
  onSelectFilter,
}: SeverityBucketsProps) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const severityStyles = getSeverityStyles(theme);

  const buckets: BucketConfig[] = [
    {
      key: 'high',
      title: 'High Risk',
      count: result.totals.high,
      icon: AlertOctagon,
      subtitle: `${SCORE_WEIGHTS.high} pts per clause`,
      footerNote: 'Confirmed sales, ad sharing or unencrypted flows',
    },
    {
      key: 'medium',
      title: 'Medium Risk',
      count: result.totals.medium,
      icon: AlertTriangle,
      subtitle: `${SCORE_WEIGHTS.medium} pts per clause`,
      footerNote: 'Conditional sharing, profiling or indefinite retention',
    },
    {
      key: 'low',
      title: 'Low Risk',
      count: result.totals.low,
      icon: Info,
      subtitle: `${SCORE_WEIGHTS.low} pts per clause`,
      footerNote: 'Routine disclosures or exception-qualified safeguards',
    },
    {
      key: 'safe',
      title: 'Protective',
      count: result.totals.safe,
      icon: ShieldCheck,
      subtitle: `+${SCORE_WEIGHTS.safe} pts (cap +${SCORE_WEIGHTS.safeCap})`,
      footerNote: 'Negated risk, encryption or strong user rights',
    },
    {
      key: 'uncertain',
      title: 'Uncertain',
      count: result.totals.uncertain,
      icon: HelpCircle,
      subtitle: '0 pts (neutral)',
      footerNote: 'Weak or conflicting NLI evidence — review manually',
    },
  ];

  const handleToggle = (key: SeverityKey) => {
    onSelectFilter(activeFilter === key ? 'all' : key);
  };

  return (
    <section aria-labelledby="risk-breakdown-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="risk-breakdown-heading"
            className="font-display text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: 'var(--text)' }}
          >
            Clause Risk Breakdown
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            Select any bucket to filter clause-level semantic findings below.
          </p>
        </div>

        {activeFilter !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectFilter('all')}
            className="rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer"
            style={{
              borderColor: isLight ? 'rgba(109, 40, 217, 0.28)' : 'rgba(192, 132, 252, 0.25)',
              backgroundColor: isLight ? 'rgba(109, 40, 217, 0.08)' : 'rgba(157, 78, 221, 0.1)',
              color: isLight ? '#5b21b6' : '#c084fc',
            }}
          >
            Clear filter
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {buckets.map((bucket) => {
          const style = severityStyles[bucket.key];
          const Icon = bucket.icon;
          const isActive = activeFilter === bucket.key;

          const idleBg = isLight
            ? 'rgba(255, 255, 255, 0.84)'
            : 'rgba(10, 5, 16, 0.68)';

          const cardShadow = isActive
            ? isLight
              ? `0 14px 30px -16px ${style.glow}, inset 0 0 0 1px ${style.activeBorder}`
              : `0 18px 44px -18px ${style.glow}, inset 0 0 0 1px ${style.activeBorder}`
            : isLight
              ? '0 10px 26px -18px rgba(45, 18, 64, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
              : '0 18px 44px -24px rgba(0, 0, 0, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.05)';

          return (
            <TiltCard key={bucket.key} maxTilt={5} glareOpacity={isLight ? 0.08 : 0.12}>
              <button
                type="button"
                onClick={() => handleToggle(bucket.key)}
                aria-pressed={isActive}
                title={`Filter findings by ${bucket.title}`}
                className="group relative flex h-full w-full flex-col rounded-2xl border p-4 text-left backdrop-blur-xl transition-all duration-200 cursor-pointer"
                style={{
                  backgroundColor: isActive ? style.dimBg : idleBg,
                  borderColor: isActive ? style.activeBorder : style.border,
                  boxShadow: cardShadow,
                }}
              >
                <div className="flex min-h-[3.1rem] items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span
                      className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold"
                      style={{ color: 'var(--text)' }}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          backgroundColor: style.hex,
                          boxShadow: isLight ? 'none' : `0 0 10px ${style.hex}`,
                        }}
                        aria-hidden="true"
                      />
                      {bucket.title}
                    </span>
                    <p className="font-mono text-[10.5px]" style={{ color: 'var(--text-muted)' }}>
                      {bucket.subtitle}
                    </p>
                  </div>

                  <span
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105"
                    style={{
                      backgroundColor: style.dimBg,
                      borderColor: style.border,
                      color: style.hex,
                    }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>

                <div className="mt-4 flex items-end justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className="font-display text-3xl sm:text-4xl font-bold leading-none tabular-nums"
                      style={{
                        color: bucket.count > 0 ? style.hex : isLight ? '#190e24' : '#f4eff8',
                      }}
                    >
                      {bucket.count}
                    </span>
                    <span className="font-mono text-[11px]" style={{ color: 'var(--text-faint)' }}>
                      {bucket.count === 1 ? 'clause' : 'clauses'}
                    </span>
                  </div>

                  <span
                    className="rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] transition-colors"
                    style={{
                      borderColor: isActive
                        ? style.activeBorder
                        : isLight
                          ? 'rgba(91, 33, 130, 0.16)'
                          : 'rgba(255, 255, 255, 0.12)',
                      color: isActive ? style.hex : isLight ? '#524066' : '#a99cb8',
                      backgroundColor: isActive
                        ? isLight
                          ? 'rgba(255, 255, 255, 0.85)'
                          : 'rgba(4, 2, 8, 0.55)'
                        : 'transparent',
                    }}
                  >
                    {isActive ? 'Filtered' : 'Filter'}
                  </span>
                </div>

                <p
                  className="mt-3 flex-1 border-t pt-2.5 text-[11px] leading-snug"
                  style={{
                    borderColor: isLight ? 'rgba(91, 33, 130, 0.1)' : 'rgba(255, 255, 255, 0.08)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {bucket.footerNote}
                </p>
              </button>
            </TiltCard>
          );
        })}
      </div>
    </section>
  );
}
