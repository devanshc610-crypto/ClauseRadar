import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PRIVACY_TAXONOMY, type PrivacyPracticeCategory } from '../../lib/semantic';
import { useTheme } from '../../context/ThemeContext';
import { useSound } from '../../context/SoundContext';
import { VelocitySkew } from '../motion';

export function SignalMarquee() {
  const { theme } = useTheme();
  const { playClick } = useSound();
  const isLight = theme === 'light';
  const shouldReduceMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<PrivacyPracticeCategory | null>(null);

  const selectedEntry = selected
    ? PRIVACY_TAXONOMY.find((t) => t.key === selected) ?? null
    : null;

  const track = [...PRIVACY_TAXONOMY, ...PRIVACY_TAXONOMY];

  return (
    <section
      aria-label="Ten semantic privacy practice dimensions"
      className="relative w-full py-6 sm:py-8 overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 mb-3 flex flex-wrap items-center justify-between gap-2">
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.22em] ${
            isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]/85'
          }`}
        >
          10 Semantic Practice Dimensions · Click any signal to inspect
        </span>
        <span
          className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
            isLight ? 'text-[#75618a]' : 'text-[#6b5f7a]'
          }`}
        >
          {paused ? 'paused' : 'hover to pause'}
        </span>
      </div>

      {/* Edge-masked infinite marquee with scroll-velocity skew */}
      <VelocitySkew maxSkew={2.8}>
      <div
        className="relative overflow-hidden py-1"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{
          WebkitMaskImage:
            'linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)',
          maskImage:
            'linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)',
        }}
      >
        <div
          className={`flex w-max items-center gap-3 ${
            shouldReduceMotion ? 'flex-wrap justify-center w-full px-5' : 'signal-marquee-track'
          }`}
          style={{ animationPlayState: paused || selected ? 'paused' : 'running' }}
        >
          {(shouldReduceMotion ? PRIVACY_TAXONOMY : track).map((entry, idx) => {
            const active = selected === entry.key;
            const dotColor =
              entry.confirmedSeverity === 'high'
                ? isLight
                  ? '#d9143f'
                  : '#ff3b5c'
                : entry.confirmedSeverity === 'medium'
                  ? isLight
                    ? '#b45309'
                    : '#ffb020'
                  : isLight
                    ? '#6d28d9'
                    : '#c084fc';

            return (
              <button
                key={`${entry.key}-${idx}`}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  playClick();
                  setSelected((prev) => (prev === entry.key ? null : entry.key));
                }}
                className={`group inline-flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2 font-mono text-xs transition-all duration-200 cursor-pointer ${
                  active
                    ? isLight
                      ? 'border-[#6d28d9]/50 bg-[#ede3f7] text-[#190e24] shadow-[0_8px_20px_-10px_rgba(109,40,217,0.45)] scale-[1.03]'
                      : 'border-[#ff526b]/60 bg-[#2d1240]/90 text-white shadow-[0_0_20px_-6px_rgba(255,46,76,0.55)] scale-[1.03]'
                    : isLight
                      ? 'border-[#5b2182]/14 bg-white/75 text-[#312042] hover:border-[#6d28d9]/40 hover:bg-white'
                      : 'border-[#c084fc]/16 bg-[#0d0615]/75 text-[#d8c8eb] hover:border-[#ff526b]/45 hover:bg-[#1a0b24]/90 hover:text-white'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full transition-transform duration-200 group-hover:scale-125"
                  style={{ backgroundColor: dotColor, boxShadow: `0 0 8px ${dotColor}aa` }}
                  aria-hidden="true"
                />
                <span className="whitespace-nowrap font-medium">{entry.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      </VelocitySkew>

      {/* Expandable interactive detail strip when a pill is clicked */}
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <AnimatePresence mode="wait">
          {selectedEntry && (
            <motion.div
              key={selectedEntry.key}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`mt-4 rounded-2xl border p-4 sm:px-5 sm:py-4 backdrop-blur-xl ${
                isLight
                  ? 'border-[#6d28d9]/22 bg-white/88 text-[#190e24] shadow-[0_14px_34px_-16px_rgba(45,18,64,0.25)]'
                  : 'border-[#c084fc]/24 bg-[#10071a]/88 text-[#f4eff8] shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)]'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 max-w-2xl">
                  <p className="font-heading text-sm font-semibold">{selectedEntry.label}</p>
                  <p
                    className={`text-xs sm:text-[13px] leading-relaxed ${
                      isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                    }`}
                  >
                    {selectedEntry.description} {selectedEntry.guidance}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                    isLight
                      ? 'border-[#5b2182]/16 text-[#524066] hover:bg-[#5b2182]/10'
                      : 'border-white/12 text-[#a99cb8] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  Close
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
