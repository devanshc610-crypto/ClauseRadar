import { Lock, Code2, GraduationCap } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { AnimatedRadar, ScrambleText, ScrollReveal, TextReveal } from '../motion';

const PILLARS = [
  {
    icon: Lock,
    title: 'Zero External Transmission',
    description:
      'Your policy text lives strictly inside browser memory and local sessionStorage. No backend servers, no upload pipelines, no analytics beacons.',
    accentDark: 'text-[#34e5a6] border-[#34e5a6]/28 bg-[#34e5a6]/10',
    accentLight: 'text-[#047857] border-[#047857]/26 bg-[#d1fae5]',
  },
  {
    icon: Code2,
    title: 'Transparent Semantic Rubric',
    description:
      'On-device NLI analysis evaluates context, negation, and conditional phrasing. Every clause shows raw uncalibrated model signals alongside its scoring reason.',
    accentDark: 'text-[#c084fc] border-[#c084fc]/28 bg-[#9d4edd]/14',
    accentLight: 'text-[#6d28d9] border-[#6d28d9]/26 bg-[#ede9fe]',
  },
  {
    icon: GraduationCap,
    title: 'Academic & Educational Focus',
    description:
      'Built to sharpen critical reading of privacy policies for students, researchers, and everyday users — clearly framed as an educational AI aid, not legal advice.',
    accentDark: 'text-[#ff526b] border-[#ff526b]/28 bg-[#ff2e4c]/12',
    accentLight: 'text-[#be123c] border-[#e11d48]/28 bg-[#ffe4e6]',
  },
] as const;

export function WhySection() {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <section
      id="why"
      aria-labelledby="why-heading"
      className="scroll-mt-24 relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Atmospheric Geometry & Radar */}
          <ScrollReveal direction="left" className="lg:col-span-5 order-2 lg:order-1">
            <div
              className={`relative mx-auto flex aspect-square max-w-[380px] items-center justify-center rounded-3xl border p-8 backdrop-blur-xl overflow-hidden transition-colors ${
                isLight
                  ? 'border-[#6d28d9]/18 bg-white/84 shadow-[0_28px_70px_-30px_rgba(91,33,130,0.22)]'
                  : 'border-[#c084fc]/18 bg-[#08030f]/82 shadow-[0_30px_80px_-32px_rgba(157,78,221,0.5)]'
              }`}
            >
              {/* Background radial glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: isLight
                    ? 'radial-gradient(circle at 30% 25%, rgba(124,58,237,0.12), transparent 55%), radial-gradient(circle at 75% 75%, rgba(225,29,72,0.1), transparent 58%)'
                    : 'radial-gradient(circle at 30% 25%, rgba(157,78,221,0.26), transparent 55%), radial-gradient(circle at 75% 75%, rgba(92,16,43,0.4), transparent 58%)',
                }}
              />

              {/* Diagonal crosshair lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 320 320"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              >
                <line
                  x1="20"
                  y1="20"
                  x2="300"
                  y2="300"
                  stroke={isLight ? 'rgba(109,40,217,0.18)' : 'rgba(192,132,252,0.16)'}
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                <line
                  x1="300"
                  y1="20"
                  x2="20"
                  y2="300"
                  stroke={isLight ? 'rgba(225,29,72,0.16)' : 'rgba(255,46,76,0.16)'}
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
                <rect
                  x="26"
                  y="26"
                  width="268"
                  height="268"
                  rx="18"
                  fill="none"
                  stroke={isLight ? 'rgba(109,40,217,0.14)' : 'rgba(192,132,252,0.12)'}
                  strokeWidth="1"
                />
              </svg>

              {/* Corner coordinate markers */}
              <span
                aria-hidden="true"
                className={`absolute top-4 left-4 font-mono text-[9px] uppercase tracking-[0.18em] ${
                  isLight ? 'text-[#524066]/80' : 'text-[#a99cb8]/72'
                }`}
              >
                LOCAL // SANDBOX
              </span>
              <span
                aria-hidden="true"
                className={`absolute bottom-4 right-4 font-mono text-[9px] uppercase tracking-[0.18em] ${
                  isLight ? 'font-medium text-[#047857]' : 'text-[#34e5a6]/82'
                }`}
              >
                NO NETWORK I/O
              </span>

              {/* Subtle violet radar centerpiece */}
              <div className="relative z-10 scale-[0.86] sm:scale-100">
                <AnimatedRadar
                  size={220}
                  variant="violet"
                  intensity="subtle"
                  showBlips={true}
                  ariaLabel="Ambient violet privacy radar graphic"
                />
              </div>

              {/* Tiny layered corner tag */}
              <div
                className={`absolute bottom-5 left-5 z-20 rounded-xl border px-3 py-2 backdrop-blur-md ${
                  isLight
                    ? 'border-[#6d28d9]/20 bg-white/92 shadow-[0_10px_24px_-12px_rgba(91,33,130,0.2)]'
                    : 'border-[#c084fc]/24 bg-[#0f0618]/92'
                }`}
              >
                <p
                  className={`font-mono text-[9px] uppercase tracking-[0.14em] ${
                    isLight ? 'text-[#6a5680]' : 'text-[#a99cb8]'
                  }`}
                >
                  Data Boundary
                </p>
                <p
                  className={`mt-0.5 font-heading text-xs font-semibold ${
                    isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                  }`}
                >
                  Browser Memory Only
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Editorial Copy & 3 Pillars */}
          <div className="lg:col-span-7 order-1 lg:order-2">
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
                <ScrambleText text="Why ClauseRadar?" />
              </span>
            </ScrollReveal>

            <h2
              id="why-heading"
              className={`mt-3 font-display text-3xl font-bold leading-[1.1] tracking-[-0.02em] sm:text-4xl lg:text-[2.65rem] ${
                isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
              }`}
            >
              <TextReveal
                as="span"
                text="Privacy policies aren't written to be read. We help you interrogate them."
              />
            </h2>

            <ScrollReveal delay={0.12}>
              <p
                className={`mt-5 text-base leading-relaxed ${
                  isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                }`}
              >
                Critical clauses about data brokerage, third-party disclosures, behavioral tracking,
                and retention are routinely buried beneath dense walls of legalese. Checking what
                you&apos;re agreeing to shouldn&apos;t require handing your document over to yet
                another remote service.
              </p>
            </ScrollReveal>

            {/* 3 Value Pillars */}
            <div className="mt-9 space-y-4">
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <ScrollReveal key={pillar.title} delay={0.14 + idx * 0.08}>
                    <div
                      className={`group flex items-start gap-4 rounded-2xl border p-4 sm:p-5 transition-colors ${
                        isLight
                          ? 'border-[#5b2182]/12 bg-white/80 hover:border-[#6d28d9]/32 hover:bg-white/95 shadow-[0_12px_30px_-20px_rgba(91,33,130,0.2)]'
                          : 'border-white/[0.07] bg-[#0c0514]/72 hover:border-[#c084fc]/32 hover:bg-[#160a22]/85'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                          isLight ? pillar.accentLight : pillar.accentDark
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3
                          className={`font-heading text-base font-semibold ${
                            isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'
                          }`}
                        >
                          {pillar.title}
                        </h3>
                        <p
                          className={`mt-1 text-sm leading-relaxed ${
                            isLight ? 'text-[#524066]' : 'text-[#a99cb8]'
                          }`}
                        >
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
