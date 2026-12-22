import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowDown, ShieldCheck, Lock, Sliders } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { MagneticButton, TextReveal, WobblyButton } from '../motion';
import { HeroRadarVisual } from './HeroRadarVisual';

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: '100% browser-side' },
  { icon: Lock, label: 'Zero uploads' },
  { icon: Sliders, label: 'Weighted heuristic' },
] as const;

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Subtle depth-based scroll parallax (copy drifts slightly faster than radar)
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.72]);
  const radarY = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const radarScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);

  const handleExploreClick = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    const target = document.getElementById('how-it-works');
    if (target) {
      window.history.replaceState(null, '', '/#how-it-works');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative w-full overflow-hidden pt-8 pb-16 sm:pt-10 sm:pb-20 lg:pt-12 lg:pb-16"
    >
      {/* Living atmospheric aura behind hero */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-28 left-1/3 h-[540px] w-[780px] rounded-full blur-[115px] will-change-transform ${
          shouldReduceMotion ? 'opacity-55 -translate-x-1/2' : 'hero-aura'
        }`}
        style={{
          background: isLight
            ? 'radial-gradient(ellipse at 42% 45%, rgba(168,85,247,0.18) 0%, rgba(244,63,94,0.14) 44%, rgba(232,121,249,0.08) 68%, transparent 78%)'
            : 'radial-gradient(ellipse at 42% 45%, rgba(157,78,221,0.34) 0%, rgba(92,16,43,0.34) 44%, rgba(255,46,76,0.18) 68%, transparent 78%)',
        }}
      />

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
                  ? 'border-[#e11d48]/26 bg-white/84 shadow-[0_10px_26px_-12px_rgba(225,29,72,0.28)]'
                  : 'border-[#ff526b]/30 bg-[#0d0614]/82 shadow-[0_0_24px_-10px_rgba(255,46,76,0.55)]'
              }`}
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-[#ff2e4c] opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ff2e4c] shadow-[0_0_10px_#ff2e4c]" />
              </span>
              <span
                className={`font-mono text-[10px] font-medium uppercase tracking-[0.2em] sm:text-[11px] ${
                  isLight ? 'text-[#3b1c4f]' : 'text-[#f4eff8]/92'
                }`}
              >
                Client-side privacy intelligence
              </span>
            </motion.div>

            {/* Expressive Display Headline */}
            <h1
              id="hero-heading"
              className={`font-display text-[2.15rem] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[2.8rem] lg:text-[2.8rem] xl:text-[3rem] ${
                isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
              }`}
            >
              <TextReveal
                as="span"
                mode="lines"
                text={'Your privacy.\nYour data.'}
                delay={0.08}
                stagger={0.11}
                className="block"
              />
              <span className="block overflow-hidden pb-2">
                <motion.span
                  initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { y: '108%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.72, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className={`inline-block bg-clip-text text-transparent ${
                    isLight
                      ? 'bg-gradient-to-r from-[#6d28d9] via-[#be123c] to-[#e11d48] drop-shadow-[0_6px_20px_rgba(190,18,60,0.16)]'
                      : 'bg-gradient-to-r from-[#c084fc] via-[#ff2e4c] to-[#ff526b] drop-shadow-[0_0_28px_rgba(255,46,76,0.38)]'
                  }`}
                >
                  Their hidden agenda.
                </motion.span>
              </span>
            </h1>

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

            {/* Primary & Secondary CTAs */}
            <motion.div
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
                    ? 'border-[#6d28d9]/24 bg-white/85 text-[#190e24] shadow-[0_12px_28px_-14px_rgba(91,33,130,0.22)] hover:border-[#e11d48]/45 hover:bg-white'
                    : 'border-[#c084fc]/28 bg-[#0f0618]/78 text-[#f4eff8] hover:border-[#ff526b]/55 hover:bg-[#1e0c2d]/90'
                }`}
              >
                <span>Explore How It Works</span>
                <ArrowDown
                  className={`h-4 w-4 transition-transform group-hover:translate-y-0.5 ${
                    isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'
                  }`}
                  aria-hidden="true"
                />
              </MagneticButton>
            </motion.div>

            {/* Honest Trust Strip */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
              className={`mt-7 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t pt-5 ${
                isLight ? 'border-[#5b2182]/14' : 'border-white/[0.08]'
              }`}
            >
              {TRUST_ITEMS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] ${
                    isLight ? 'text-[#4e3b63]' : 'text-[#a99cb8]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'}`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Radar Visual Composition */}
          <motion.div
            style={shouldReduceMotion ? undefined : { y: radarY, scale: radarScale }}
            className="lg:col-span-5 will-change-transform"
          >
            <HeroRadarVisual />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
