import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ScanText,
  Scale,
  BookOpenCheck,
  ShieldCheck,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { ScrambleText, ScrollReveal, TextReveal, TiltCard, VelocitySkew } from '../motion';
import { KEYWORD_DB } from '../../lib/analyzer';

const GRADE_SCALE = [
  {
    grade: 'A',
    range: '90–100',
    dark: 'bg-[#34e5a6]/20 border-[#34e5a6]/40 text-[#34e5a6]',
    light: 'bg-[#d1fae5]/90 border-[#047857]/32 text-[#047857]',
  },
  {
    grade: 'B',
    range: '75–89',
    dark: 'bg-[#34e5a6]/12 border-[#34e5a6]/28 text-[#34e5a6]/90',
    light: 'bg-[#ecfdf5]/95 border-[#047857]/24 text-[#065f46]',
  },
  {
    grade: 'C',
    range: '55–74',
    dark: 'bg-[#ffb020]/16 border-[#ffb020]/35 text-[#ffb020]',
    light: 'bg-[#fef3c7]/95 border-[#b45309]/30 text-[#b45309]',
  },
  {
    grade: 'D',
    range: '35–54',
    dark: 'bg-[#ffb020]/12 border-[#ffb020]/25 text-[#ffb020]/90',
    light: 'bg-[#fffbeb]/95 border-[#b45309]/24 text-[#92400e]',
  },
  {
    grade: 'F',
    range: '0–34',
    dark: 'bg-[#ff3b5c]/18 border-[#ff3b5c]/40 text-[#ff526b]',
    light: 'bg-[#ffe4e6]/95 border-[#d9143f]/32 text-[#be123c]',
  },
] as const;

const INTERPRETATION_PREVIEW = [
  {
    label: 'High Risk',
    term: 'third-party sharing',
    impact: `−${KEYWORD_DB.high.weight} pts`,
    note: 'Review which external partners receive data and whether sharing can be restricted.',
    badgeDark: 'border-[#ff3b5c]/35 bg-[#ff3b5c]/14 text-[#ff526b]',
    badgeLight: 'border-[#d9143f]/30 bg-[#ffe4e6] text-[#be123c]',
  },
  {
    label: 'Medium Risk',
    term: 'location data',
    impact: `−${KEYWORD_DB.medium.weight} pts`,
    note: 'Distinguish coarse IP-level region lookup from continuous GPS tracking.',
    badgeDark: 'border-[#ffb020]/35 bg-[#ffb020]/14 text-[#ffb020]',
    badgeLight: 'border-[#b45309]/30 bg-[#fef3c7] text-[#b45309]',
  },
  {
    label: 'Positive',
    term: 'encrypted',
    impact: `+${KEYWORD_DB.safe.weight} pts`,
    note: 'Stronger policies specify standards such as TLS 1.3 or AES-256.',
    badgeDark: 'border-[#34e5a6]/35 bg-[#34e5a6]/14 text-[#34e5a6]',
    badgeLight: 'border-[#047857]/28 bg-[#d1fae5] text-[#047857]',
  },
] as const;

const WAVE_BARS = [0.35, 0.72, 0.5, 0.94, 0.62, 0.84, 0.44, 0.76, 0.55, 0.88, 0.4, 0.68];

/** Shared cross-card spotlight overlay rendered inside each bento tile. */
function BentoGlowOverlay({
  active,
  localX,
  localY,
}: {
  active: boolean;
  localX: number;
  localY: number;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
      style={{
        opacity: active ? 1 : 0,
        background: `radial-gradient(360px circle at ${localX}px ${localY}px, rgba(var(--brand-rgb-b), 0.38), rgba(var(--brand-rgb-a), 0.16) 40%, transparent 70%)`,
        WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
        padding: '1.25px',
      }}
    />
  );
}

export function FeaturesSection() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const shouldReduceMotion = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [canHover, setCanHover] = useState(false);
  const [pointer, setPointer] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const handleGridMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!canHover || shouldReduceMotion) return;
    setPointer({ x: event.clientX, y: event.clientY, active: true });
  };

  const handleGridLeave = () => {
    setPointer((prev) => ({ ...prev, active: false }));
  };

  const getLocalCoords = (index: number) => {
    const node = cardRefs.current[index];
    if (!node || !pointer.active) return { x: 0, y: 0 };
    const rect = node.getBoundingClientRect();
    return { x: pointer.x - rect.left, y: pointer.y - rect.top };
  };

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="scroll-mt-24 relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <ScrollReveal>
              <span
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em]"
                style={{ color: isLight ? 'var(--brand-a)' : 'var(--brand-a-soft)' }}
              >
                <span
                  className="h-px w-6"
                  style={{
                    backgroundImage: 'linear-gradient(90deg, var(--brand-a), var(--brand-b))',
                  }}
                  aria-hidden="true"
                />
                <ScrambleText text="Capabilities" />
              </span>
            </ScrollReveal>

            <h2
              id="features-heading"
              className={`mt-3 font-display text-3xl font-bold leading-[1.1] tracking-[-0.02em] sm:text-4xl lg:text-[2.75rem] ${
                isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
              }`}
            >
              <TextReveal as="span" text="Built to expose fine print — with open math." />
            </h2>
          </div>

          <ScrollReveal delay={0.14} className="max-w-sm">
            <p
              className={`text-sm leading-relaxed ${
                isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
              }`}
            >
              Instead of vague scores, ClauseRadar shows every analyzed clause, its exact excerpt,
              and the transparent reasoning behind the final grade.
            </p>
          </ScrollReveal>
        </div>

        {/* Spotlight Bento Grid (shared cross-card border illumination) */}
        <VelocitySkew maxSkew={1.4}>
          <div
            ref={gridRef}
            onMouseMove={handleGridMove}
            onMouseLeave={handleGridLeave}
            className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12"
          >
            {/* Card 1: Risk Detection + Live Signal Wave (col-span-7) */}
            <ScrollReveal delay={0.05} className="md:col-span-7 h-full">
              <div
                ref={(el) => {
                  cardRefs.current[0] = el;
                }}
                data-cursor-label="INSPECT"
                className="relative h-full rounded-2xl"
              >
                <TiltCard maxTilt={5} glareOpacity={0.14} className="h-full">
                  <article className="glass-panel group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-100 opacity-55"
                      style={{ background: 'rgba(var(--brand-rgb-b), 0.16)' }}
                    />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                              isLight
                                ? 'border-[#d9143f]/28 bg-[#ffe4e6] text-[#be123c]'
                                : 'border-[#ff3b5c]/30 bg-[#ff3b5c]/14 text-[#ff526b]'
                            }`}
                          >
                            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span
                            className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                              isLight ? 'text-[#be123c]' : 'text-[#ff526b]'
                            }`}
                          >
                            01 · Signal Dictionary
                          </span>
                        </div>

                        {/* Live Animated Signal Wave Micro-graphic */}
                        <div
                          aria-hidden="true"
                          className="hidden sm:flex items-end gap-[3px] h-7 px-2.5 py-1 rounded-lg border border-white/[0.08] bg-black/15"
                        >
                          {WAVE_BARS.map((peak, idx) => (
                            <motion.span
                              key={idx}
                              animate={
                                shouldReduceMotion
                                  ? { scaleY: peak }
                                  : { scaleY: [peak * 0.35, peak, peak * 0.45] }
                              }
                              transition={{
                                duration: 1.4 + (idx % 4) * 0.25,
                                repeat: Infinity,
                                ease: 'easeInOut',
                                delay: idx * 0.08,
                              }}
                              className="w-[3px] h-full rounded-full origin-bottom"
                              style={{
                                backgroundImage:
                                  'linear-gradient(180deg, var(--brand-b), var(--brand-a))',
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      <h3
                        className={`mt-5 font-heading text-2xl font-semibold tracking-tight ${
                          isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                        }`}
                      >
                        Risk detection
                      </h3>
                      <p
                        className={`mt-2.5 max-w-lg text-sm leading-relaxed sm:text-[15px] ${
                          isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                        }`}
                      >
                        Instantly flags high-risk monetization, third-party sharing, behavioral
                        tracking, and unencrypted storage mentions alongside medium-risk marketing
                        and location clauses.
                      </p>
                    </div>

                    {/* Live Dictionary Chips from KEYWORD_DB */}
                    <div
                      className={`relative z-10 mt-7 space-y-3 border-t pt-5 ${
                        isLight ? 'border-[#5b2182]/12' : 'border-white/[0.07]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`mr-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                            isLight ? 'font-semibold text-[#be123c]' : 'text-[#ff526b]'
                          }`}
                        >
                          High (−{KEYWORD_DB.high.weight})
                        </span>
                        {KEYWORD_DB.high.terms.map((term) => (
                          <span
                            key={term}
                            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-all duration-200 hover:-translate-y-0.5 ${
                              isLight
                                ? 'border-[#d9143f]/26 bg-[#fff1f2] text-[#881337] hover:border-[#d9143f]/55 hover:bg-[#ffe4e6]'
                                : 'border-[#ff3b5c]/30 bg-[#ff3b5c]/12 text-[#f4eff8]/92 hover:border-[#ff526b]/65 hover:bg-[#ff3b5c]/22 hover:shadow-[0_6px_18px_-8px_rgba(255,46,76,0.6)]'
                            }`}
                          >
                            {term}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`mr-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                            isLight ? 'font-semibold text-[#b45309]' : 'text-[#ffb020]'
                          }`}
                        >
                          Med (−{KEYWORD_DB.medium.weight})
                        </span>
                        {KEYWORD_DB.medium.terms.map((term) => (
                          <span
                            key={term}
                            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-all duration-200 hover:-translate-y-0.5 ${
                              isLight
                                ? 'border-[#b45309]/26 bg-[#fffbeb] text-[#78350f] hover:border-[#b45309]/55 hover:bg-[#fef3c7]'
                                : 'border-[#ffb020]/28 bg-[#ffb020]/10 text-[#f4eff8]/92 hover:border-[#ffb020]/65 hover:bg-[#ffb020]/18 hover:shadow-[0_6px_18px_-8px_rgba(255,176,32,0.5)]'
                            }`}
                          >
                            {term}
                          </span>
                        ))}
                        <span
                          className={`ml-auto hidden sm:inline-flex items-center gap-1 font-mono text-[10px] ${
                            isLight ? 'font-medium text-[#047857]' : 'text-[#34e5a6]'
                          }`}
                        >
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          +{KEYWORD_DB.safe.terms.length} positive terms
                        </span>
                      </div>
                    </div>
                  </article>
                </TiltCard>
                {canHover && !shouldReduceMotion && (
                  <BentoGlowOverlay
                    active={pointer.active}
                    localX={getLocalCoords(0).x}
                    localY={getLocalCoords(0).y}
                  />
                )}
              </div>
            </ScrollReveal>

            {/* Card 2: Risk Classification + Shifting Risk Meter (col-span-5) */}
            <ScrollReveal delay={0.12} className="md:col-span-5 h-full">
              <div
                ref={(el) => {
                  cardRefs.current[1] = el;
                }}
                data-cursor-label="MATH"
                className="relative h-full rounded-2xl"
              >
                <TiltCard maxTilt={5} glareOpacity={0.14} className="h-full">
                  <article className="glass-panel group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-16 -bottom-16 h-48 w-48 rounded-full blur-3xl"
                      style={{ background: 'rgba(var(--brand-rgb-a), 0.18)' }}
                    />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-10 w-10 items-center justify-center rounded-xl border"
                            style={{
                              borderColor: 'rgba(var(--brand-rgb-a), 0.32)',
                              backgroundColor: 'rgba(var(--brand-rgb-a), 0.14)',
                              color: isLight ? 'var(--brand-a)' : 'var(--brand-a-soft)',
                            }}
                          >
                            <Scale className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span
                            className="font-mono text-[10px] uppercase tracking-[0.18em]"
                            style={{ color: isLight ? 'var(--brand-a)' : 'var(--brand-a-soft)' }}
                          >
                            02 · Scoring Model
                          </span>
                        </div>

                        {/* Pulsing Shield Indicator */}
                        <motion.span
                          aria-hidden="true"
                          animate={shouldReduceMotion ? undefined : { scale: [1, 1.16, 1], opacity: [0.65, 1, 0.65] }}
                          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full border"
                          style={{
                            borderColor: 'rgba(var(--brand-rgb-b), 0.45)',
                            backgroundColor: 'rgba(var(--brand-rgb-b), 0.12)',
                            color: 'var(--brand-b)',
                          }}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                        </motion.span>
                      </div>

                      <h3
                        className={`mt-5 font-heading text-2xl font-semibold tracking-tight ${
                          isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                        }`}
                      >
                        Risk classification
                      </h3>
                      <p
                        className={`mt-2.5 text-sm leading-relaxed ${
                          isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                        }`}
                      >
                        Weighted penalties and a capped positive bonus keep baseline scores
                        predictable and auditable — mapped directly to grades A through F.
                      </p>
                    </div>

                    {/* Transparent Formula + Animated Threshold Bar */}
                    <div className="relative z-10 mt-6 space-y-4">
                      <div
                        className={`rounded-xl border px-4 py-3.5 font-mono text-xs sm:text-[13px] ${
                          isLight
                            ? 'border-[#6d28d9]/22 bg-[#f5f0fb]/95 text-[#190e24] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
                            : 'border-[var(--glass-border)] bg-[#07030d]/90 text-[#f4eff8] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]'
                        }`}
                      >
                        <div
                          className={`mb-1.5 text-[10px] uppercase tracking-[0.16em] ${
                            isLight ? 'text-[#6a5680]' : 'text-[#7c6d8f]'
                          }`}
                        >
                          Baseline Formula (clamped 0–100)
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 leading-relaxed font-medium">
                          <span className={isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'}>100</span>
                          <span className={isLight ? 'text-[#be123c]' : 'text-[#ff526b]'}>
                            − {KEYWORD_DB.high.weight}·H
                          </span>
                          <span className={isLight ? 'text-[#b45309]' : 'text-[#ffb020]'}>
                            − {KEYWORD_DB.medium.weight}·M
                          </span>
                          <span className={isLight ? 'text-[#047857]' : 'text-[#34e5a6]'}>
                            + min({KEYWORD_DB.safe.weight}·P, 20)
                          </span>
                        </div>
                        {/* Animated shifting risk bar */}
                        <div
                          aria-hidden="true"
                          className="relative mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                        >
                          <div
                            className="h-full w-full"
                            style={{
                              backgroundImage:
                                'linear-gradient(90deg, #ff3b5c 0%, #ffb020 45%, #34e5a6 100%)',
                              opacity: 0.55,
                            }}
                          />
                          <motion.span
                            animate={
                              shouldReduceMotion ? { left: '72%' } : { left: ['18%', '82%', '56%', '74%', '18%'] }
                            }
                            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
                            className="absolute top-1/2 h-3 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_10px_#fff]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-5 gap-1.5" aria-label="Grade thresholds A through F">
                        {GRADE_SCALE.map((g) => (
                          <div
                            key={g.grade}
                            className={`flex flex-col items-center rounded-lg border px-1.5 py-2 text-center transition-transform duration-200 hover:-translate-y-0.5 ${
                              isLight ? g.light : `${g.dark} hover:brightness-125`
                            }`}
                          >
                            <span className="font-display text-sm font-bold leading-none">{g.grade}</span>
                            <span
                              className={`mt-1 font-mono text-[9px] ${
                                isLight ? 'text-[#524066]' : 'text-[#f4eff8]/78'
                              }`}
                            >
                              {g.range}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                </TiltCard>
                {canHover && !shouldReduceMotion && (
                  <BentoGlowOverlay
                    active={pointer.active}
                    localX={getLocalCoords(1).x}
                    localY={getLocalCoords(1).y}
                  />
                )}
              </div>
            </ScrollReveal>

            {/* Card 3: Privacy Language Analysis + Cipher Stream (col-span-5) */}
            <ScrollReveal delay={0.16} className="md:col-span-5 h-full">
              <div
                ref={(el) => {
                  cardRefs.current[2] = el;
                }}
                data-cursor-label="CONTEXT"
                className="relative h-full rounded-2xl"
              >
                <TiltCard maxTilt={5} glareOpacity={0.14} className="h-full">
                  <article className="glass-panel group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8">
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                              isLight
                                ? 'border-[#047857]/26 bg-[#d1fae5] text-[#047857]'
                                : 'border-[#34e5a6]/28 bg-[#34e5a6]/10 text-[#34e5a6]'
                            }`}
                          >
                            <ScanText className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span
                            className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                              isLight ? 'text-[#047857]' : 'text-[#34e5a6]'
                            }`}
                          >
                            03 · Context Extraction
                          </span>
                        </div>

                        {/* Subtle flowing encrypted stream ticker */}
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline-block max-w-[92px] overflow-hidden whitespace-nowrap font-mono text-[9px] tracking-[0.16em] opacity-60"
                          style={{ color: 'var(--brand-a-soft)' }}
                        >
                          <motion.span
                            className="inline-block"
                            animate={shouldReduceMotion ? undefined : { x: ['0%', '-50%'] }}
                            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                          >
                            0x7F·NLI·AES·TLS·0x7F·NLI·AES·TLS·
                          </motion.span>
                        </span>
                      </div>

                      <h3
                        className={`mt-5 font-heading text-2xl font-semibold tracking-tight ${
                          isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                        }`}
                      >
                        Privacy language analysis
                      </h3>
                      <p
                        className={`mt-2.5 text-sm leading-relaxed ${
                          isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                        }`}
                      >
                        Keyword counts alone can mislead. ClauseRadar analyzes complete sentences
                        for negation, conditional wording, and real intent.
                      </p>
                    </div>

                    {/* Illustrative excerpt preview */}
                    <div
                      className={`relative z-10 mt-6 rounded-xl border p-4 ${
                        isLight
                          ? 'border-[#5b2182]/14 bg-[#f5f0fb]/90'
                          : 'border-white/[0.08] bg-[#07030d]/90'
                      }`}
                    >
                      <div
                        className={`mb-2 flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.16em] ${
                          isLight ? 'text-[#6a5680]' : 'text-[#7c6d8f]'
                        }`}
                      >
                        <span>illustrative excerpt</span>
                        <span className={isLight ? 'font-medium text-[#be123c]' : 'text-[#ff526b]'}>
                          sentence boundary
                        </span>
                      </div>
                      <p
                        className={`font-mono text-xs leading-relaxed ${
                          isLight ? 'text-[#3b264f]' : 'text-[#b8a9c9]'
                        }`}
                      >
                        &ldquo;&hellip;we restrict{' '}
                        <mark
                          className={`rounded border px-1 py-0.5 ${
                            isLight
                              ? 'border-[#d9143f]/32 bg-[#ffe4e6] text-[#9f1239]'
                              : 'border-[#ff3b5c]/35 bg-[#ff3b5c]/22 text-[#ff8fa3]'
                          }`}
                        >
                          third-party sharing
                        </mark>{' '}
                        to vetted service providers, and we{' '}
                        <mark
                          className={`rounded border px-1 py-0.5 ${
                            isLight
                              ? 'border-[#047857]/28 bg-[#d1fae5] text-[#065f46]'
                              : 'border-[#34e5a6]/30 bg-[#34e5a6]/18 text-[#6ee7b7]'
                          }`}
                        >
                          do not sell
                        </mark>{' '}
                        your data to data brokers.&rdquo;
                      </p>
                    </div>
                  </article>
                </TiltCard>
                {canHover && !shouldReduceMotion && (
                  <BentoGlowOverlay
                    active={pointer.active}
                    localX={getLocalCoords(2).x}
                    localY={getLocalCoords(2).y}
                  />
                )}
              </div>
            </ScrollReveal>

            {/* Card 4: Easy-to-understand findings (col-span-7) */}
            <ScrollReveal delay={0.2} className="md:col-span-7 h-full">
              <div
                ref={(el) => {
                  cardRefs.current[3] = el;
                }}
                data-cursor-label="FINDINGS"
                className="relative h-full rounded-2xl"
              >
                <TiltCard maxTilt={5} glareOpacity={0.14} className="h-full">
                  <article className="glass-panel group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -bottom-12 h-52 w-52 rounded-full blur-3xl"
                      style={{ background: 'rgba(var(--brand-rgb-b), 0.14)' }}
                    />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                              isLight
                                ? 'border-[#e11d48]/28 bg-[#ffe4e6] text-[#be123c]'
                                : 'border-[#ff526b]/30 bg-[#5c102b]/45 text-[#ff526b]'
                            }`}
                          >
                            <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <span
                            className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                              isLight ? 'text-[#be123c]' : 'text-[#ff526b]'
                            }`}
                          >
                            04 · Plain-English Findings
                          </span>
                        </div>

                        {/* Live triple status dots */}
                        <div aria-hidden="true" className="hidden sm:flex items-center gap-1.5">
                          {['#ff3b5c', '#ffb020', '#34e5a6'].map((c, idx) => (
                            <motion.span
                              key={c}
                              animate={shouldReduceMotion ? undefined : { opacity: [0.4, 1, 0.4] }}
                              transition={{ duration: 1.8, repeat: Infinity, delay: idx * 0.45 }}
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: c, boxShadow: `0 0 8px ${c}` }}
                            />
                          ))}
                        </div>
                      </div>

                      <h3
                        className={`mt-5 font-heading text-2xl font-semibold tracking-tight ${
                          isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                        }`}
                      >
                        Easy-to-understand findings
                      </h3>
                      <p
                        className={`mt-2.5 max-w-xl text-sm leading-relaxed ${
                          isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                        }`}
                      >
                        Every finding pairs its category badge and evidence excerpt with a clear
                        explanation and what to look for next in the policy.
                      </p>
                    </div>

                    {/* Structured preview rows */}
                    <div className="relative z-10 mt-6 space-y-2.5">
                      {INTERPRETATION_PREVIEW.map((item) => (
                        <div
                          key={item.term}
                          className={`flex flex-col gap-1.5 rounded-xl border px-4 py-3 transition-transform duration-200 hover:translate-x-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                            isLight
                              ? 'border-[#5b2182]/12 bg-[#f8f5fc]/95'
                              : 'border-white/[0.07] bg-[#08040e]/76'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-md border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] ${
                                  isLight ? item.badgeLight : item.badgeDark
                                }`}
                              >
                                {item.label}
                              </span>
                              <span
                                className={`font-mono text-xs font-medium ${
                                  isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                                }`}
                              >
                                &ldquo;{item.term}&rdquo;
                              </span>
                            </div>
                            <p
                              className={`mt-1 text-xs leading-relaxed ${
                                isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                              }`}
                            >
                              {item.note}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 font-mono text-[11px] font-semibold ${
                              isLight ? 'text-[#2b173c]' : 'text-[#f4eff8]/85'
                            }`}
                          >
                            {item.impact}
                          </span>
                        </div>
                      ))}
                    </div>
                  </article>
                </TiltCard>
                {canHover && !shouldReduceMotion && (
                  <BentoGlowOverlay
                    active={pointer.active}
                    localX={getLocalCoords(3).x}
                    localY={getLocalCoords(3).y}
                  />
                )}
              </div>
            </ScrollReveal>
          </div>
        </VelocitySkew>
      </div>
    </section>
  );
}
