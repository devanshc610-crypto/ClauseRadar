import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Radar, ShieldAlert } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useSound } from '../../context/SoundContext';
import { ScrambleText, ScrollReveal, TextReveal, TiltCard } from '../motion';

const STEPS = [
  {
    num: '01',
    title: 'Paste a privacy policy',
    description:
      'Paste any policy text straight into the editor or drop a local .txt file from your device — nothing is transmitted to a server.',
    icon: FileText,
    meta: 'TXT / PASTE · LOCAL ONLY',
    accentDark: 'from-[#9d4edd]/42 via-[#c084fc]/14 to-transparent',
    accentLight: 'from-[#7c3aed]/14 via-[#c084fc]/06 to-transparent',
    iconDark: 'text-[#c084fc] border-[#c084fc]/30 bg-[#9d4edd]/14',
    iconLight: 'text-[#6d28d9] border-[#6d28d9]/26 bg-[#ede9fe]',
    numDark: 'text-[#c084fc]/24 group-hover:text-[#c084fc]/48',
    numLight: 'text-[#6d28d9]/16 group-hover:text-[#6d28d9]/36',
  },
  {
    num: '02',
    title: 'Run the analysis',
    description:
      'ClauseRadar performs an instant whole-word regex scan directly in your browser against weighted High, Medium, and Positive clause dictionaries.',
    icon: Radar,
    meta: 'WHOLE-WORD REGEX · IN-BROWSER',
    accentDark: 'from-[#ff2e4c]/46 via-[#9d4edd]/14 to-transparent',
    accentLight: 'from-[#e11d48]/14 via-[#f43f5e]/05 to-transparent',
    iconDark: 'text-[#ff526b] border-[#ff526b]/30 bg-[#ff2e4c]/14',
    iconLight: 'text-[#be123c] border-[#e11d48]/28 bg-[#ffe4e6]',
    numDark: 'text-[#ff2e4c]/24 group-hover:text-[#ff526b]/48',
    numLight: 'text-[#e11d48]/16 group-hover:text-[#e11d48]/34',
  },
  {
    num: '03',
    title: 'Understand the risks',
    description:
      'Review your 0–100 score, letter grade A–F, exact policy excerpts in context, and plain-English interpretations so you can read smarter.',
    icon: ShieldAlert,
    meta: 'SCORE 0–100 · GRADE A–F',
    accentDark: 'from-[#34e5a6]/36 via-[#9d4edd]/12 to-transparent',
    accentLight: 'from-[#047857]/12 via-[#10b981]/05 to-transparent',
    iconDark: 'text-[#34e5a6] border-[#34e5a6]/30 bg-[#34e5a6]/10',
    iconLight: 'text-[#047857] border-[#047857]/26 bg-[#d1fae5]',
    numDark: 'text-[#34e5a6]/22 group-hover:text-[#34e5a6]/44',
    numLight: 'text-[#047857]/16 group-hover:text-[#047857]/32',
  },
] as const;

export function HowItWorksSection() {
  const { theme } = useTheme();
  const { playClick } = useSound();
  const isLight = theme === 'light';
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-24 relative py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Header */}
        <div className="max-w-2xl">
          <ScrollReveal>
            <span
              className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] ${
                isLight ? 'text-[#be123c]' : 'text-[#ff526b]'
              }`}
            >
              <span
                className={`h-px w-6 bg-gradient-to-r ${
                  isLight ? 'from-[#e11d48] to-[#7c3aed]' : 'from-[#ff2e4c] to-[#9d4edd]'
                }`}
                aria-hidden="true"
              />
              <ScrambleText text="How It Works" />
            </span>
          </ScrollReveal>

          <h2
            id="how-it-works-heading"
            className={`mt-3 font-display text-3xl font-bold leading-[1.1] tracking-[-0.02em] sm:text-4xl lg:text-[2.75rem] ${
              isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
            }`}
          >
            <TextReveal
              as="span"
              text="From dense legalese to clear signals in three steps."
            />
          </h2>

          <ScrollReveal delay={0.12}>
            <p
              className={`mt-4 text-base leading-relaxed ${
                isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
              }`}
            >
              Every scan executes instantaneously in browser memory using deterministic rules — no
              black-box waiting queues, no remote storage.
            </p>
          </ScrollReveal>
        </div>

        {/* Shared-element layoutId step tabs */}
        <div
          role="tablist"
          aria-label="Workflow steps"
          className={`mt-10 inline-flex flex-wrap items-center gap-1 rounded-full border p-1 backdrop-blur-md ${
            isLight
              ? 'border-[#5b2182]/14 bg-white/75'
              : 'border-[var(--glass-border)] bg-[#0b0613]/75'
          }`}
        >
          {STEPS.map((step, idx) => {
            const active = activeStep === idx;
            return (
              <button
                key={step.num}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveStep(idx);
                  playClick();
                }}
                className={`relative rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-white'
                    : isLight
                      ? 'text-[#524066] hover:text-[#190e24]'
                      : 'text-[#a99cb8] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="how-it-works-active-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full"
                    style={{
                      backgroundImage: 'linear-gradient(135deg, var(--brand-a), var(--brand-b))',
                      boxShadow: '0 4px 16px -4px rgba(var(--brand-rgb-b), 0.6)',
                    }}
                  />
                )}
                <span className="relative z-10">{step.num} · {step.title.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Steps Grid with Connecting Flow Line */}
        <div className="relative mt-7">
          {/* Connecting flow line (desktop horizontal) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute left-[12%] right-[12%] top-12 hidden h-px bg-gradient-to-r lg:block ${
              isLight
                ? 'from-[#6d28d9]/18 via-[#e11d48]/42 to-[#047857]/28'
                : 'from-[#c084fc]/15 via-[#ff2e4c]/48 to-[#34e5a6]/28'
            }`}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <ScrollReveal key={step.num} delay={index * 0.1} className="h-full">
                  <div
                    onMouseEnter={() => setActiveStep(index)}
                    onClick={() => {
                      setActiveStep(index);
                      playClick();
                    }}
                    className="relative h-full rounded-2xl"
                    data-cursor-label={`STEP ${step.num}`}
                  >
                    {activeStep === index && (
                      <motion.span
                        layoutId="how-it-works-active-ring"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-[2px] rounded-[18px] border"
                        style={{
                          borderColor: 'rgba(var(--brand-rgb-b), 0.65)',
                          boxShadow: '0 0 26px -8px rgba(var(--brand-rgb-b), 0.55)',
                        }}
                      />
                    )}
                    <TiltCard maxTilt={6} glareOpacity={0.14} className="h-full">
                    <article className="glass-panel group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-7">
                      {/* Top radial glow accent */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-12 left-0 right-0 h-32 bg-gradient-to-b opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${
                          isLight ? step.accentLight : step.accentDark
                        }`}
                      />

                      <div className="relative z-10">
                        <div className="flex items-start justify-between gap-4">
                          <div
                            className={`flex h-12 w-12 items-center justify-center rounded-xl border backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${
                              isLight ? step.iconLight : step.iconDark
                            }`}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </div>

                          <span
                            aria-hidden="true"
                            className={`font-mono text-4xl font-bold leading-none tracking-tighter transition-colors duration-300 sm:text-5xl ${
                              isLight ? step.numLight : step.numDark
                            }`}
                          >
                            {step.num}
                          </span>
                        </div>

                        <h3
                          className={`mt-7 font-heading text-xl font-semibold tracking-tight ${
                            isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                          }`}
                        >
                          {step.title}
                        </h3>

                        <p
                          className={`mt-3 text-sm leading-relaxed sm:text-[15px] ${
                            isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                          }`}
                        >
                          {step.description}
                        </p>
                      </div>

                      <div
                        className={`relative z-10 mt-7 flex items-center justify-between border-t pt-4 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                          isLight
                            ? 'border-[#5b2182]/12 text-[#75618a] group-hover:text-[#4e3b63]'
                            : 'border-white/[0.07] text-[#6b5f7a] group-hover:text-[#a99cb8]'
                        }`}
                      >
                        <span>{step.meta}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                      </div>
                    </article>
                  </TiltCard>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
