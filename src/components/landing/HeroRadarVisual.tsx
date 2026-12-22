import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ShieldCheck, Cpu, SlidersHorizontal } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useSound } from '../../context/SoundContext';
import { AnimatedRadar, FloatingElement } from '../motion';
import type { RadarIntensity, RadarVariant } from '../motion/AnimatedRadar';
import { KEYWORD_DB } from '../../lib/analyzer';

export type DemoSignalKey = 'protective' | 'risky' | 'encrypted';

export interface HeroRadarVisualProps {
  demoSignal?: DemoSignalKey | null;
}

type ActiveCard = 'high' | 'local' | 'safe' | 'engine' | null;

const RADAR_STATE_BY_CARD: Record<Exclude<ActiveCard, null>, { variant: RadarVariant; intensity: RadarIntensity }> = {
  // Keep intensity constant ('normal') so CSS animation-duration never changes mid-rotation
  // (changing duration on a running @keyframes causes a jarring angle jump/lag in Chromium).
  high: { variant: 'crimson', intensity: 'normal' },
  local: { variant: 'safe', intensity: 'normal' },
  safe: { variant: 'safe', intensity: 'normal' },
  engine: { variant: 'violet', intensity: 'normal' },
};

export function HeroRadarVisual({ demoSignal = null }: HeroRadarVisualProps = {}) {
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const { playPing } = useSound();
  const isLight = theme === 'light';
  const stageRef = useRef<HTMLDivElement>(null);
  const [canHover, setCanHover] = useState(false);
  const [activeCard, setActiveCard] = useState<ActiveCard>(null);
  const [stageGlow, setStageGlow] = useState({ x: 50, y: 50, active: false });
  const [pingKey, setPingKey] = useState(0);

  const totalTerms =
    KEYWORD_DB.high.terms.length +
    KEYWORD_DB.medium.terms.length +
    KEYWORD_DB.safe.terms.length;

  const rawPitchX = useMotionValue(0);
  const rawPitchY = useMotionValue(0);
  const pitchX = useSpring(rawPitchX, { stiffness: 110, damping: 22, mass: 0.7 });
  const pitchY = useSpring(rawPitchY, { stiffness: 110, damping: 22, mass: 0.7 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion || !canHover) return;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      rawPitchY.set(nx * 10);
      rawPitchX.set(-ny * 8);

      const node = stageRef.current;
      if (node) {
        const rect = node.getBoundingClientRect();
        const inside =
          event.clientX >= rect.left - 80 &&
          event.clientX <= rect.right + 80 &&
          event.clientY >= rect.top - 80 &&
          event.clientY <= rect.bottom + 80;
        if (inside) {
          setStageGlow({
            x: ((event.clientX - rect.left) / rect.width) * 100,
            y: ((event.clientY - rect.top) / rect.height) * 100,
            active: true,
          });
        } else {
          setStageGlow((prev) => (prev.active ? { ...prev, active: false } : prev));
        }
      }
    };

    const onLeave = () => {
      rawPitchX.set(0);
      rawPitchY.set(0);
      setStageGlow((prev) => ({ ...prev, active: false }));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [shouldReduceMotion, canHover, rawPitchX, rawPitchY]);

  // Pulse a concentric sonar ring whenever the hero mini-scanner clause changes
  useEffect(() => {
    if (demoSignal) {
      setPingKey((k) => k + 1);
    }
  }, [demoSignal]);

  const effectiveActiveCard: ActiveCard =
    activeCard ??
    (demoSignal === 'risky'
      ? 'high'
      : demoSignal === 'encrypted'
        ? 'local'
        : demoSignal === 'protective'
          ? 'safe'
          : null);

  const radarCfg = effectiveActiveCard
    ? RADAR_STATE_BY_CARD[effectiveActiveCard]
    : { variant: 'default' as RadarVariant, intensity: 'normal' as RadarIntensity };

  const cardOpacityClass = (card: Exclude<ActiveCard, null>) =>
    effectiveActiveCard && effectiveActiveCard !== card ? 'opacity-65 scale-[0.985]' : 'opacity-100 scale-100';

  const bloomBackground = isLight
    ? activeCard === 'safe' || activeCard === 'local'
      ? 'radial-gradient(circle at 48% 46%, rgba(16,185,129,0.2) 0%, rgba(139,92,246,0.16) 46%, rgba(255,255,255,0.12) 72%, transparent 82%)'
      : activeCard === 'engine'
        ? 'radial-gradient(circle at 48% 46%, rgba(124,58,237,0.2) 0%, rgba(192,132,252,0.18) 46%, rgba(244,114,182,0.08) 70%, transparent 82%)'
        : 'radial-gradient(circle at 46% 44%, rgba(225,29,72,0.18) 0%, rgba(124,58,237,0.14) 44%, rgba(244,114,182,0.08) 68%, transparent 80%)'
    : activeCard === 'safe' || activeCard === 'local'
      ? 'radial-gradient(circle at 48% 46%, rgba(52,229,166,0.24) 0%, rgba(157,78,221,0.24) 45%, rgba(59,11,30,0.22) 70%, transparent 82%)'
      : activeCard === 'engine'
        ? 'radial-gradient(circle at 48% 46%, rgba(192,132,252,0.32) 0%, rgba(157,78,221,0.24) 44%, rgba(59,11,30,0.22) 70%, transparent 82%)'
        : 'radial-gradient(circle at 46% 44%, rgba(255,46,76,0.34) 0%, rgba(157,78,221,0.25) 42%, rgba(59,11,30,0.3) 68%, transparent 80%)';

  const axisStroke = isLight ? 'rgba(91,33,130,0.16)' : 'rgba(192,132,252,0.14)';
  const outerRingStroke = isLight ? 'rgba(91,33,130,0.2)' : 'rgba(192,132,252,0.2)';
  const crimsonArcStroke = isLight ? 'rgba(225,29,72,0.58)' : 'rgba(255,46,76,0.58)';
  const violetArcStroke = isLight ? 'rgba(109,40,217,0.5)' : 'rgba(192,132,252,0.52)';
  const tickMinorStroke = isLight ? 'rgba(91,33,130,0.26)' : 'rgba(192,132,252,0.3)';
  const tickMajorStroke = isLight ? 'rgba(225,29,72,0.72)' : 'rgba(255,82,107,0.72)';

  const floatingBaseLight = 'bg-white/90 backdrop-blur-xl shadow-[0_14px_34px_-14px_rgba(59,18,86,0.22)]';

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex w-full max-w-[540px] flex-col items-center justify-center pt-4 pb-2 sm:py-8 lg:py-6"
      aria-label="Illustrative privacy radar visualization"
    >
      {/* Atmospheric radial bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="h-[300px] w-[300px] rounded-full blur-[78px] transition-all duration-700 sm:h-[440px] sm:w-[440px]"
          style={{ background: bloomBackground }}
        />
      </div>

      {/* Cursor-responsive local instrument glow */}
      {canHover && !shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500"
          style={{
            opacity: stageGlow.active ? 1 : 0,
            background: isLight
              ? `radial-gradient(280px circle at ${stageGlow.x}% ${stageGlow.y}%, rgba(225,29,72,0.12), rgba(109,40,217,0.08) 42%, transparent 72%)`
              : `radial-gradient(280px circle at ${stageGlow.x}% ${stageGlow.y}%, rgba(255,46,76,0.18), rgba(192,132,252,0.11) 42%, transparent 72%)`,
          }}
        />
      )}

      {/* Outer perspective stage */}
      <motion.div
        style={
          canHover && !shouldReduceMotion
            ? { rotateX: pitchX, rotateY: pitchY, transformPerspective: 1100 }
            : undefined
        }
        className="relative flex aspect-square w-full max-w-[330px] items-center justify-center sm:max-w-[392px] will-change-transform"
      >
        {/* Outer rotating orbital ring, degree ticks & subtle telemetry tethers */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-85"
        >
          {/* Faint crosshair axes */}
          <line x1="200" y1="6" x2="200" y2="394" stroke={axisStroke} strokeWidth="1" strokeDasharray="3 7" />
          <line x1="6" y1="200" x2="394" y2="200" stroke={axisStroke} strokeWidth="1" strokeDasharray="3 7" />

          {/* Subtle diagonal tether connectors toward floating cards */}
          <g className="hidden sm:block" strokeDasharray="2 5" strokeWidth="1">
            <line
              x1="64"
              y1="82"
              x2="132"
              y2="134"
              stroke={
                activeCard === 'high'
                  ? isLight ? 'rgba(217,20,63,0.8)' : 'rgba(255,59,92,0.78)'
                  : isLight ? 'rgba(217,20,63,0.3)' : 'rgba(255,59,92,0.3)'
              }
              style={{ transition: 'stroke 240ms ease' }}
            />
            <line
              x1="336"
              y1="96"
              x2="268"
              y2="142"
              stroke={
                activeCard === 'local'
                  ? isLight ? 'rgba(4,120,87,0.75)' : 'rgba(52,229,166,0.72)'
                  : isLight ? 'rgba(109,40,217,0.28)' : 'rgba(192,132,252,0.26)'
              }
              style={{ transition: 'stroke 240ms ease' }}
            />
            <line
              x1="64"
              y1="312"
              x2="132"
              y2="262"
              stroke={
                activeCard === 'safe'
                  ? isLight ? 'rgba(4,120,87,0.78)' : 'rgba(52,229,166,0.76)'
                  : isLight ? 'rgba(4,120,87,0.26)' : 'rgba(52,229,166,0.26)'
              }
              style={{ transition: 'stroke 240ms ease' }}
            />
            <line
              x1="336"
              y1="322"
              x2="268"
              y2="264"
              stroke={
                activeCard === 'engine'
                  ? isLight ? 'rgba(109,40,217,0.78)' : 'rgba(192,132,252,0.78)'
                  : isLight ? 'rgba(109,40,217,0.28)' : 'rgba(192,132,252,0.26)'
              }
              style={{ transition: 'stroke 240ms ease' }}
            />
          </g>

          {/* Outer static dashed ring */}
          <circle
            cx="200"
            cy="200"
            r="192"
            fill="none"
            stroke={outerRingStroke}
            strokeWidth="1"
            strokeDasharray="2 8"
          />

          {/* Subtle arc segments */}
          <path
            d="M 55 112 A 170 170 0 0 1 168 33"
            fill="none"
            stroke={crimsonArcStroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M 345 288 A 170 170 0 0 1 232 367"
            fill="none"
            stroke={violetArcStroke}
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Degree ticks */}
          {Array.from({ length: 36 }).map((_, idx) => {
            const angle = (idx * 10 * Math.PI) / 180;
            const isMajor = idx % 9 === 0;
            const inner = isMajor ? 174 : 182;
            const outer = 190;
            const x1 = 200 + Math.cos(angle) * inner;
            const y1 = 200 + Math.sin(angle) * inner;
            const x2 = 200 + Math.cos(angle) * outer;
            const y2 = 200 + Math.sin(angle) * outer;
            return (
              <line
                key={idx}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isMajor ? tickMajorStroke : tickMinorStroke}
                strokeWidth={isMajor ? '1.6' : '1'}
              />
            );
          })}
        </svg>

        {/* Counter-rotating hairline ring */}
        <motion.div
          aria-hidden="true"
          animate={shouldReduceMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          className={`pointer-events-none absolute inset-[9%] rounded-full border border-dashed ${
            isLight ? 'border-[#6d28d9]/28' : 'border-[#c084fc]/24'
          }`}
        >
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#ff2e4c] shadow-[0_0_12px_#ff2e4c]" />
          <span
            className={`absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full ${
              isLight
                ? 'bg-[#6d28d9] shadow-[0_0_10px_rgba(109,40,217,0.6)]'
                : 'bg-[#c084fc] shadow-[0_0_10px_#c084fc]'
            }`}
          />
        </motion.div>

        {/* Coordinate labels */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-2 left-1/2 hidden -translate-x-1/2 font-mono text-[9px] tracking-[0.22em] sm:block ${
            isLight ? 'text-[#524066]/80' : 'text-[#a99cb8]/72'
          }`}
        >
          000° · LOCAL
        </span>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-2 left-1/2 hidden -translate-x-1/2 font-mono text-[9px] tracking-[0.22em] sm:block ${
            isLight ? 'text-[#524066]/80' : 'text-[#a99cb8]/72'
          }`}
        >
          180° · 0x00
        </span>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 top-1/2 hidden -translate-x-2 -translate-y-1/2 -rotate-90 font-mono text-[9px] tracking-[0.2em] sm:block ${
            isLight ? 'text-[#6a5680]' : 'text-[#7c6d8f]'
          }`}
        >
          270°
        </span>
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-0 top-1/2 hidden translate-x-2 -translate-y-1/2 rotate-90 font-mono text-[9px] tracking-[0.2em] sm:block ${
            isLight ? 'text-[#6a5680]' : 'text-[#7c6d8f]'
          }`}
        >
          090°
        </span>

        {/* Centerpiece Radar (click to emit concentric sonar ping) */}
        <motion.button
          type="button"
          onClick={() => {
            setPingKey((k) => k + 1);
            playPing();
          }}
          data-cursor-label="PING"
          aria-label="Emit radar sonar ping"
          title="Click to emit sonar ping"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex items-center justify-center rounded-full scale-[0.72] sm:scale-[0.94] lg:scale-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-b)]"
        >
          {pingKey > 0 && !shouldReduceMotion && (
            <motion.span
              key={pingKey}
              aria-hidden="true"
              initial={{ scale: 0.3, opacity: 0.95 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute inset-0 rounded-full border-2"
              style={{
                borderColor: 'var(--brand-b)',
                boxShadow: '0 0 28px rgba(var(--brand-rgb-b), 0.7)',
              }}
            />
          )}
          <AnimatedRadar
            size={280}
            variant={radarCfg.variant}
            intensity={radarCfg.intensity}
            showBlips={true}
            ariaLabel="ClauseRadar privacy scanning radar centerpiece"
          />
        </motion.button>

        {/* Floating Glass Panel 1 — Top Left: High-Risk Sample Signal */}
        <FloatingElement
          parallax={24}
          floatY={7}
          floatX={2.5}
          tilt={5}
          duration={5.8}
          delay={0}
          className="absolute left-0 top-2 z-20 sm:-left-6 sm:top-6 lg:-left-7"
        >
          <div
            role="group"
            aria-label="Sample high-risk signal preview"
            tabIndex={0}
            onMouseEnter={() => setActiveCard('high')}
            onMouseLeave={() => setActiveCard(null)}
            onFocus={() => setActiveCard('high')}
            onBlur={() => setActiveCard(null)}
            className={`glass-panel cursor-default rounded-xl border px-2.5 py-2 sm:px-3.5 sm:py-2.5 transition-all duration-300 hover:-translate-y-1 ${cardOpacityClass('high')} ${
              isLight
                ? `${floatingBaseLight} border-[#d9143f]/28 hover:border-[#d9143f]/65 hover:shadow-[0_18px_36px_-12px_rgba(217,20,63,0.28)]`
                : 'border-[#ff3b5c]/34 bg-[#0d0512]/88 shadow-[0_14px_34px_-12px_rgba(255,46,76,0.48)] hover:border-[#ff526b]/72 hover:shadow-[0_18px_40px_-10px_rgba(255,46,76,0.68)]'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 font-mono text-[8.5px] sm:text-[9px] uppercase tracking-[0.14em] ${
                isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLight ? 'bg-[#d9143f]' : 'bg-[#ff3b5c] shadow-[0_0_8px_#ff3b5c]'
                }`}
              />
              <span>sample preview</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
              <span
                className={`font-mono text-[10px] sm:text-xs ${
                  isLight ? 'font-medium text-[#190e24]' : 'text-[#f4eff8]'
                }`}
              >
                &ldquo;sell your data&rdquo;
              </span>
              <span
                className={`rounded-md border px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px] font-semibold ${
                  isLight
                    ? 'border-[#d9143f]/32 bg-[#ffe4e6] text-[#be123c]'
                    : 'border-[#ff3b5c]/40 bg-[#ff3b5c]/16 text-[#ff526b]'
                }`}
              >
                −{KEYWORD_DB.high.weight}
              </span>
            </div>
            {activeCard === 'high' && (
              <p
                className={`mt-1 hidden font-mono text-[9px] sm:block ${
                  isLight ? 'text-[#be123c]' : 'text-[#ff8fa3]'
                }`}
              >
                High-risk penalty per match
              </p>
            )}
          </div>
        </FloatingElement>

        {/* Floating Glass Panel 2 — Top Right: 100% Local Processing */}
        <FloatingElement
          parallax={-20}
          floatY={6}
          floatX={3}
          tilt={4.5}
          duration={6.4}
          delay={0.6}
          className="absolute right-0 top-14 z-20 sm:-right-4 sm:top-12 lg:-right-4 xl:-right-8"
        >
          <div
            role="group"
            aria-label="Local browser processing guarantee"
            tabIndex={0}
            onMouseEnter={() => setActiveCard('local')}
            onMouseLeave={() => setActiveCard(null)}
            onFocus={() => setActiveCard('local')}
            onBlur={() => setActiveCard(null)}
            className={`glass-panel cursor-default rounded-xl border px-2.5 py-2 sm:px-3.5 sm:py-2.5 transition-all duration-300 hover:-translate-y-1 ${cardOpacityClass('local')} ${
              isLight
                ? `${floatingBaseLight} border-[#6d28d9]/22 hover:border-[#047857]/50 hover:shadow-[0_18px_36px_-12px_rgba(4,120,87,0.22)]`
                : 'border-[#c084fc]/28 bg-[#0b0512]/88 hover:border-[#34e5a6]/55 hover:shadow-[0_18px_36px_-12px_rgba(52,229,166,0.42)]'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                  isLight
                    ? 'border-[#047857]/28 bg-[#d1fae5] text-[#047857]'
                    : 'border-[#34e5a6]/30 bg-[#34e5a6]/12 text-[#34e5a6]'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p
                  className={`font-heading text-[10px] font-semibold sm:text-xs whitespace-nowrap ${
                    isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                  }`}
                >
                  100% Local
                </p>
                <p
                  className={`font-mono text-[8.5px] sm:text-[9px] whitespace-nowrap ${
                    isLight ? 'font-medium text-[#047857]' : 'text-[#34e5a6]/92'
                  }`}
                >
                  0 bytes uploaded
                </p>
              </div>
            </div>
            {activeCard === 'local' && (
              <p
                className={`mt-1 hidden font-mono text-[9px] sm:block ${
                  isLight ? 'text-[#065f46]' : 'text-[#6ee7b7]'
                }`}
              >
                Zero external API requests
              </p>
            )}
          </div>
        </FloatingElement>

        {/* Floating Glass Panel 3 — Bottom Left: Positive Sample Signal */}
        <FloatingElement
          parallax={-18}
          floatY={8}
          floatX={2}
          tilt={4.5}
          duration={6.1}
          delay={1.1}
          className="absolute bottom-12 left-0 z-20 sm:bottom-10 sm:-left-6"
        >
          <div
            role="group"
            aria-label="Sample privacy-positive signal preview"
            tabIndex={0}
            onMouseEnter={() => setActiveCard('safe')}
            onMouseLeave={() => setActiveCard(null)}
            onFocus={() => setActiveCard('safe')}
            onBlur={() => setActiveCard(null)}
            className={`glass-panel cursor-default rounded-xl border px-2.5 py-2 sm:px-3.5 sm:py-2.5 transition-all duration-300 hover:-translate-y-1 ${cardOpacityClass('safe')} ${
              isLight
                ? `${floatingBaseLight} border-[#047857]/26 hover:border-[#047857]/60 hover:shadow-[0_18px_36px_-12px_rgba(4,120,87,0.24)]`
                : 'border-[#34e5a6]/30 bg-[#080d12]/88 hover:border-[#34e5a6]/65 hover:shadow-[0_18px_38px_-12px_rgba(52,229,166,0.44)]'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 font-mono text-[8.5px] sm:text-[9px] uppercase tracking-[0.14em] ${
                isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
              }`}
            >
              <ShieldCheck
                className={`h-3 w-3 ${isLight ? 'text-[#047857]' : 'text-[#34e5a6]'}`}
                aria-hidden="true"
              />
              <span>sample preview</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
              <span
                className={`font-mono text-[10px] sm:text-xs ${
                  isLight ? 'font-medium text-[#190e24]' : 'text-[#f4eff8]'
                }`}
              >
                &ldquo;opt-out&rdquo;
              </span>
              <span
                className={`rounded-md border px-1.5 py-0.5 font-mono text-[9px] sm:text-[10px] font-semibold ${
                  isLight
                    ? 'border-[#047857]/30 bg-[#d1fae5] text-[#047857]'
                    : 'border-[#34e5a6]/40 bg-[#34e5a6]/14 text-[#34e5a6]'
                }`}
              >
                +{KEYWORD_DB.safe.weight}
              </span>
            </div>
            {activeCard === 'safe' && (
              <p
                className={`mt-1 hidden font-mono text-[9px] sm:block ${
                  isLight ? 'text-[#065f46]' : 'text-[#6ee7b7]'
                }`}
              >
                Positive bonus (capped at +20)
              </p>
            )}
          </div>
        </FloatingElement>

        {/* Floating Glass Panel 4 — Bottom Right: Heuristic Engine Tiers */}
        <FloatingElement
          parallax={22}
          floatY={6}
          floatX={2.5}
          tilt={5}
          duration={5.2}
          delay={0.35}
          className="absolute right-0 bottom-2 z-20 sm:-right-4 sm:bottom-5 lg:-right-4 xl:-right-7"
        >
          <div
            role="group"
            aria-label="Heuristic engine signal tiers"
            tabIndex={0}
            onMouseEnter={() => setActiveCard('engine')}
            onMouseLeave={() => setActiveCard(null)}
            onFocus={() => setActiveCard('engine')}
            onBlur={() => setActiveCard(null)}
            className={`glass-panel cursor-default rounded-xl border px-2.5 py-2 sm:px-3.5 sm:py-2.5 transition-all duration-300 hover:-translate-y-1 ${cardOpacityClass('engine')} ${
              isLight
                ? `${floatingBaseLight} border-[#6d28d9]/26 hover:border-[#6d28d9]/60 hover:shadow-[0_18px_36px_-12px_rgba(109,40,217,0.25)]`
                : 'border-[#c084fc]/28 bg-[#0e0516]/88 hover:border-[#c084fc]/68 hover:shadow-[0_18px_38px_-12px_rgba(157,78,221,0.52)]'
            }`}
          >
            <div
              className={`flex items-center gap-1.5 font-mono text-[8.5px] sm:text-[9px] uppercase tracking-[0.14em] ${
                isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              <span>semantic nli</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 whitespace-nowrap">
              <span
                className={`font-heading text-[10px] font-semibold sm:text-xs ${
                  isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                }`}
              >
                10 Practice Axes
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                <span className={`h-2 w-2 rounded-full ${isLight ? 'bg-[#d9143f]' : 'bg-[#ff3b5c] shadow-[0_0_6px_#ff3b5c]'}`} />
                <span className={`h-2 w-2 rounded-full ${isLight ? 'bg-[#d97706]' : 'bg-[#ffb020] shadow-[0_0_6px_#ffb020]'}`} />
                <span className={`h-2 w-2 rounded-full ${isLight ? 'bg-[#047857]' : 'bg-[#34e5a6] shadow-[0_0_6px_#34e5a6]'}`} />
              </div>
            </div>
            {activeCard === 'engine' && (
              <p
                className={`mt-1 hidden font-mono text-[9px] sm:block ${
                  isLight ? 'text-[#5b21b6]' : 'text-[#d8b4fe]'
                }`}
              >
                High · Medium · Positive
              </p>
            )}
          </div>
        </FloatingElement>
      </motion.div>

      {/* Honest preview label */}
      <p
        className={`mt-5 text-center font-mono text-[10px] uppercase tracking-[0.16em] ${
          isLight ? 'text-[#5b4573]/85' : 'text-[#7c6d8f]'
        }`}
      >
        illustrative preview · {totalTerms} baseline terms · click radar to ping
      </p>
    </div>
  );
}
