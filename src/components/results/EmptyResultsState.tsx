import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { AnimatedRadar, MagneticButton, ScrollReveal } from '../motion';

export function EmptyResultsState() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <section
      className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 py-16 sm:px-8 sm:py-24"
      aria-labelledby="empty-results-heading"
    >
      <ScrollReveal direction="up" distance={20} className="w-full">
        <div className="glass-panel-strong relative overflow-hidden rounded-3xl px-6 py-12 text-center sm:px-12 sm:py-16">
          {/* Decorative corner glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full blur-3xl"
            style={{
              background: isLight
                ? 'radial-gradient(circle, rgba(109, 40, 217, 0.16), rgba(217, 20, 63, 0.1) 55%, transparent 75%)'
                : 'radial-gradient(circle, rgba(157, 78, 221, 0.34), rgba(255, 46, 76, 0.16) 55%, transparent 75%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            <div className="mb-8">
              <AnimatedRadar
                size={156}
                variant="violet"
                intensity="subtle"
                ariaLabel="Idle ClauseRadar privacy scanner radar"
              />
            </div>

            <span
              className="mb-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.16em]"
              style={{
                borderColor: isLight ? 'rgba(109, 40, 217, 0.28)' : 'rgba(192, 132, 252, 0.26)',
                backgroundColor: isLight ? 'rgba(109, 40, 217, 0.08)' : 'rgba(157, 78, 221, 0.12)',
                color: isLight ? '#5b21b6' : '#c084fc',
              }}
            >
              <ShieldCheck
                className="h-3.5 w-3.5"
                style={{ color: isLight ? '#047857' : '#34e5a6' }}
                aria-hidden="true"
              />
              100% Local Session
            </span>

            <h1
              id="empty-results-heading"
              className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text)' }}
            >
              No analysis report yet
            </h1>

            <p
              className="mt-4 max-w-md text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--text-muted)' }}
            >
              Reports are generated locally inside your browser and preserved for the duration of
              your session. Paste or upload a privacy policy to inspect its risk profile.
            </p>

            <div className="mt-8">
              <MagneticButton
                to="/scanner"
                ariaLabel="Start a Policy Scan"
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-2xl border border-[#ff526b]/55 bg-gradient-to-br from-[#ff2e4c] via-[#c81d4e] to-[#7b2cbf] px-7 py-3.5 font-heading text-sm font-semibold tracking-tight text-white shadow-[0_14px_38px_-12px_rgba(255,46,76,0.72)] transition-shadow hover:shadow-[0_18px_46px_-10px_rgba(255,46,76,0.88),0_0_26px_rgba(157,78,221,0.38)] sm:text-base"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                />
                <span className="relative z-10 inline-flex items-center gap-2">
                  Start a Policy Scan
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </MagneticButton>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
