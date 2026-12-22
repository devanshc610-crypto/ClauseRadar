import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { ScrollReveal, TextReveal, WobblyButton } from '../motion';

export function FinalCtaSection() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative py-20 pb-28 sm:py-24 sm:pb-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ScrollReveal>
          <div className="glass-panel-strong relative overflow-hidden rounded-3xl px-6 py-14 text-center sm:px-12 sm:py-20">
            {/* Layered radial bloom */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: isLight
                  ? 'radial-gradient(circle at 22% 20%, rgba(168,85,247,0.18) 0%, transparent 48%), radial-gradient(circle at 78% 82%, rgba(244,63,94,0.14) 0%, transparent 48%), radial-gradient(circle at 50% 50%, rgba(251,207,232,0.28) 0%, transparent 68%)'
                  : 'radial-gradient(circle at 22% 20%, rgba(157,78,221,0.34) 0%, transparent 48%), radial-gradient(circle at 78% 82%, rgba(255,46,76,0.28) 0%, transparent 48%), radial-gradient(circle at 50% 50%, rgba(92,16,43,0.48) 0%, transparent 68%)',
              }}
            />

            {/* Subtle orbital arc watermark */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 400"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
              preserveAspectRatio="xMidYMid slice"
            >
              <circle
                cx="400"
                cy="200"
                r="185"
                fill="none"
                stroke={isLight ? 'rgba(109,40,217,0.18)' : 'rgba(192,132,252,0.22)'}
                strokeWidth="1"
                strokeDasharray="3 8"
              />
              <circle
                cx="400"
                cy="200"
                r="270"
                fill="none"
                stroke={isLight ? 'rgba(225,29,72,0.14)' : 'rgba(255,46,76,0.18)'}
                strokeWidth="1"
              />
              <line
                x1="80"
                y1="200"
                x2="720"
                y2="200"
                stroke={isLight ? 'rgba(109,40,217,0.1)' : 'rgba(192,132,252,0.1)'}
                strokeWidth="1"
              />
            </svg>

            {/* Fine corner markers */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-4 left-4 h-3 w-3 border-l border-t ${
                isLight ? 'border-[#e11d48]/55' : 'border-[#ff526b]/55'
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-4 right-4 h-3 w-3 border-r border-t ${
                isLight ? 'border-[#6d28d9]/55' : 'border-[#c084fc]/55'
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-4 left-4 h-3 w-3 border-l border-b ${
                isLight ? 'border-[#6d28d9]/55' : 'border-[#c084fc]/55'
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-4 right-4 h-3 w-3 border-r border-b ${
                isLight ? 'border-[#e11d48]/55' : 'border-[#ff526b]/55'
              }`}
            />

            <div className="relative z-10 mx-auto max-w-2xl">
              <div
                className={`mb-6 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] ${
                  isLight
                    ? 'border-[#047857]/28 bg-white/88 text-[#047857]'
                    : 'border-[#34e5a6]/30 bg-[#08030e]/82 text-[#34e5a6]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ready · 100% client-side</span>
              </div>

              <h2
                id="final-cta-heading"
                className={`font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.025em] sm:text-4xl lg:text-5xl ${
                  isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                }`}
              >
                <TextReveal
                  as="span"
                  text="Your data deserves better. Start investigating."
                />
              </h2>

              <p
                className={`mx-auto mt-5 max-w-xl text-base leading-relaxed ${
                  isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                }`}
              >
                Paste any privacy policy or explore with the built-in sample document inside the
                scanner. On-device semantic analysis, zero policy text uploaded.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <WobblyButton to="/scanner" variant="primary" size="lg" className="text-white">
                  <span>Analyze a Privacy Policy</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </WobblyButton>
              </div>

              <p
                className={`mt-7 font-mono text-[10px] tracking-[0.06em] ${
                  isLight ? 'text-[#5b4573]/85' : 'text-[#a99cb8]/78'
                }`}
              >
                General zero-shot NLI semantic analysis (not trained on OPP-115 or legal corpora) — not legal advice. Built for educational / research demonstration.
              </p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
