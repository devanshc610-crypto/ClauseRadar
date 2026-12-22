import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowDown,
  ShieldCheck,
  Lock,
  Cpu,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useSound } from '../../context/SoundContext';
import { InteractiveHeadline, MagneticButton, ScrambleText, WobblyButton } from '../motion';
import { HeroRadarVisual, type DemoSignalKey } from './HeroRadarVisual';

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: '100% browser-side' },
  { icon: Lock, label: 'Zero uploads' },
  { icon: Cpu, label: 'On-device semantic NLI' },
] as const;

interface DemoClause {
  key: DemoSignalKey;
  short: string;
  clause: string;
  verdict: string;
  category: string;
  detail: string;
  tone: 'safe' | 'risk' | 'encrypt';
}

const DEMO_CLAUSES: DemoClause[] = [
  {
    key: 'protective',
    short: 'Negation test',
    clause: '“We never sell your personal information.”',
    verdict: 'Protective',
    category: 'Third-Party Sharing',
    detail: 'NLI recognizes the negation — zero risky sale penalty.',
    tone: 'safe',
  },
  {
    key: 'risky',
    short: 'Ad sharing',
    clause: '“We may share data with advertising partners.”',
    verdict: 'Conditional Risk',
    category: 'Advertising Sharing',
    detail: 'Flags optional third-party disclosure for closer review.',
    tone: 'risk',
  },
  {
    key: 'encrypted',
    short: 'Security',
    clause: '“We encrypt all data in transit with TLS 1.3.”',
    verdict: 'Protective',
    category: 'Data Security',
    detail: 'Recognized as a concrete technical safeguard.',
    tone: 'encrypt',
  },
];

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const { playPing } = useSound();
  const isLight = theme === 'light';
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedDemo, setSelectedDemo] = useState<DemoSignalKey>('protective');

  const activeClause = DEMO_CLAUSES.find((c) => c.key === selectedDemo) ?? DEMO_CLAUSES[0];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Multi-layer depth scroll parallax (distinct speeds + subtle fade/scale)
  const auraY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.68]);
  const ctaY = useTransform(scrollYProgress, [0, 1], [0, -18]);
  const radarY = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const radarScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const radarOpacity = useTransform(scrollYProgress, [0, 0.95], [1, 0.78]);

  const handleExploreClick = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    const target = document.getElementById('how-it-works');
    if (target) {
      window.history.replaceState(null, '', '/#how-it-works');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectDemo = (key: DemoSignalKey) => {
    setSelectedDemo(key);
    playPing();
  };

  const verdictStyle =
    activeClause.tone === 'risk'
      ? isLight
        ? { border: 'rgba(217,20,63,0.34)', bg: '#ffe4e6', text: '#be123c' }
        : { border: 'rgba(255,59,92,0.42)', bg: 'rgba(255,59,92,0.16)', text: '#ff6b81' }
      : isLight
        ? { border: 'rgba(4,120,87,0.32)', bg: '#d1fae5', text: '#047857' }
        : { border: 'rgba(52,229,166,0.4)', bg: 'rgba(52,229,166,0.14)', text: '#34e5a6' };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative w-full overflow-hidden pt-8 pb-14 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-14"
    >
      {/* Living atmospheric aura behind hero with deeper scroll parallax */}
      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { y: auraY }}
        className={`pointer-events-none absolute -top-28 left-1/3 h-[540px] w-[780px] rounded-full blur-[115px] will-change-transform ${
          shouldReduceMotion ? 'opacity-55 -translate-x-1/2' : 'hero-aura'
        }`}
      >
        <div
          className="h-full w-full rounded-full"
          style={{
            background: isLight
              ? 'radial-gradient(ellipse at 42% 45%, rgba(var(--brand-rgb-a),0.16) 0%, rgba(var(--brand-rgb-b),0.12) 44%, rgba(var(--brand-rgb-a),0.06) 68%, transparent 78%)'
              : 'radial-gradient(ellipse at 42% 45%, rgba(var(--brand-rgb-a),0.32) 0%, rgba(var(--brand-rgb-b),0.26) 44%, rgba(var(--brand-rgb-b),0.12) 68%, transparent 78%)',
          }}
        />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Copy Column */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
            className="lg:col-span-7 will-change-transform"
          >
            {/* Eyebrow badge */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className={`mb-5 inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 backdrop-blur-md transition-colors ${
                isLight
                  ? 'border-[var(--brand-a)]/26 bg-white/84 shadow-[0_10px_26px_-12px_rgba(var(--brand-rgb-a),0.26)]'
                  : 'border-[var(--brand-b)]/32 bg-[#0d0614]/82 shadow-[0_0_24px_-10px_rgba(var(--brand-rgb-b),0.55)]'
              }`}
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span
                  className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping"
                  style={{ backgroundColor: 'var(--brand-b)' }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: 'var(--brand-b)',
                    boxShadow: '0 0 10px var(--brand-b)',
                  }}
                />
              </span>
              <ScrambleText
                text="Client-side privacy intelligence"
                className={`font-mono text-[10px] font-medium uppercase tracking-[0.2em] sm:text-[11px] ${
                  isLight ? 'text-[#3b1c4f]' : 'text-[#f4eff8]/92'
                }`}
              />
            </motion.div>

            {/* Interactive Kinetic Display Headline — letters ripple under cursor */}
            <InteractiveHeadline
              id="hero-heading"
              radius={136}
              maxOffset={18}
              className={`font-display text-[2.15rem] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[2.8rem] lg:text-[2.8rem] xl:text-[3rem] ${
                isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
              }`}
              lines={[
                { text: 'Your privacy.' },
                { text: 'Your data.' },
                { text: 'Their hidden agenda.', gradient: true, className: 'pb-1.5' },
              ]}
            />

            {/* Supporting copy */}
            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className={`mt-5 max-w-xl text-base leading-relaxed sm:text-[17px] ${
                isLight ? 'text-[#4e3b63]' : 'text-[#a99cb8]'
              }`}
            >
              Don&apos;t blindly trust privacy policies. Discover what companies really say about
              your data with ClauseRadar.
            </motion.p>

            {/* Primary & Secondary CTAs (independent depth layer) */}
            <motion.div
              style={shouldReduceMotion ? undefined : { y: ctaY }}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-col items-stretch gap-3.5 sm:flex-row sm:items-center sm:gap-4"
            >
              <WobblyButton
                to="/scanner"
                variant="primary"
                size="lg"
                className="justify-center text-white"
              >
                <span>Analyze a Privacy Policy</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </WobblyButton>

              <MagneticButton
                href="#how-it-works"
                onClick={handleExploreClick}
                strength={0.24}
                maxDistance={8}
                radius={24}
                className={`group inline-flex items-center justify-center gap-2 rounded-2xl border px-6 py-3.5 font-heading text-sm font-medium backdrop-blur-md transition-colors sm:text-base ${
                  isLight
                    ? 'border-[var(--brand-a)]/24 bg-white/85 text-[#190e24] shadow-[0_12px_28px_-14px_rgba(var(--brand-rgb-a),0.22)] hover:border-[var(--brand-b)]/55 hover:bg-white'
                    : 'border-[var(--glass-border)] bg-[#0f0618]/78 text-[#f4eff8] hover:border-[var(--brand-b)]/60 hover:bg-white/[0.08]'
                }`}
              >
                <span>Explore How It Works</span>
                <ArrowDown
                  className="h-4 w-4 transition-transform group-hover:translate-y-0.5"
                  style={{ color: 'var(--brand-a-soft)' }}
                  aria-hidden="true"
                />
              </MagneticButton>
            </motion.div>

            {/* Interactive Live Mini-Scanner Demo */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
              className={`mt-7 max-w-xl rounded-2xl border p-3.5 sm:p-4 backdrop-blur-xl transition-colors ${
                isLight
                  ? 'border-[var(--brand-a)]/18 bg-white/80 shadow-[0_14px_34px_-18px_rgba(var(--brand-rgb-a),0.22)]'
                  : 'border-[var(--glass-border)] bg-[#080510]/74 shadow-[0_18px_42px_-20px_rgba(0,0,0,0.85)]'
              }`}
              data-cursor-label="TEST"
              aria-label="Interactive live clause preview demo"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] ${
                    isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                  }`}
                >
                  <Sparkles className="h-3 w-3" style={{ color: 'var(--brand-b)' }} aria-hidden="true" />
                  <span>Try a clause live · syncs radar</span>
                </span>

                <div
                  role="tablist"
                  aria-label="Sample clause presets"
                  className={`inline-flex items-center gap-1 rounded-full border p-0.5 ${
                    isLight
                      ? 'border-[#5b2182]/12 bg-[#f3edf9]/85'
                      : 'border-white/[0.08] bg-white/[0.04]'
                  }`}
                >
                  {DEMO_CLAUSES.map((item) => {
                    const active = item.key === selectedDemo;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSelectDemo(item.key)}
                        className={`relative rounded-full px-2.5 py-1 font-mono text-[10px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'text-white'
                            : isLight
                              ? 'text-[#524066] hover:text-[#190e24]'
                              : 'text-[#a99cb8] hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="hero-mini-scanner-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full"
                            style={{
                              backgroundImage:
                                item.tone === 'risk'
                                  ? 'linear-gradient(135deg, #e11d48, #ff3b5c)'
                                  : 'linear-gradient(135deg, var(--brand-a), var(--brand-b))',
                              boxShadow:
                                item.tone === 'risk'
                                  ? '0 4px 14px -4px rgba(255,59,92,0.65)'
                                  : '0 4px 14px -4px rgba(var(--brand-rgb-b),0.65)',
                            }}
                          />
                        )}
                        <span className="relative z-10">{item.short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeClause.key}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p
                      className={`font-mono text-xs sm:text-[13px] font-medium ${
                        isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                      }`}
                    >
                      {activeClause.clause}
                    </p>
                    <p
                      className={`mt-0.5 text-[11.5px] leading-snug ${
                        isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                      }`}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-wider opacity-75">
                        {activeClause.category}
                      </span>{' '}
                      · {activeClause.detail}
                    </p>
                  </div>

                  <span
                    className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]"
                    style={{
                      borderColor: verdictStyle.border,
                      backgroundColor: verdictStyle.bg,
                      color: verdictStyle.text,
                    }}
                  >
                    {activeClause.tone === 'risk' ? (
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    )}
                    {activeClause.verdict}
                  </span>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Honest Trust Strip */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.76, ease: [0.22, 1, 0.36, 1] }}
              className={`mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t pt-4 ${
                isLight ? 'border-[#5b2182]/14' : 'border-white/[0.08]'
              }`}
            >
              {TRUST_ITEMS.map(({ icon: Icon, label }) => (
                <motion.div
                  key={label}
                  whileHover={shouldReduceMotion ? undefined : { y: -2, scale: 1.04 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className={`group/trust inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-default ${
                    isLight
                      ? 'text-[#4e3b63] hover:text-[#190e24]'
                      : 'text-[#a99cb8] hover:text-[#f4eff8]'
                  }`}
                >
                  <Icon
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover/trust:scale-125"
                    style={{ color: 'var(--brand-a-soft)' }}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Radar Visual Composition (depth layer) */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: radarY, scale: radarScale, opacity: radarOpacity }}
            className="lg:col-span-5 will-change-transform"
          >
            <HeroRadarVisual demoSignal={selectedDemo} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
