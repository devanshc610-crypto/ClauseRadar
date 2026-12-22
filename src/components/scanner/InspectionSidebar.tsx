import { ShieldCheck, Cpu, Lock, Info } from 'lucide-react';
import { ScrollReveal } from '../motion';
import { useTheme } from '../../context/ThemeContext';
import { MODEL_CONFIG, PRIVACY_TAXONOMY, SCORE_WEIGHTS } from '../../lib/semantic';

export interface InspectionSidebarProps {
  modelCached?: boolean | null;
}

export function InspectionSidebar({ modelCached }: InspectionSidebarProps) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return (
    <ScrollReveal direction="up" delay={0.12} className="lg:sticky lg:top-28 space-y-4">
      <aside
        aria-label="Semantic model details and privacy practice taxonomy"
        className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5"
      >
        <div>
          <p
            className={`text-[11px] font-heading font-semibold uppercase tracking-[0.14em] ${
              isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'
            }`}
          >
            Semantic NLI Engine
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--text)]">
            10 Privacy Practice Dimensions
          </h2>
          <p className="mt-1.5 text-xs text-[var(--text-muted)] leading-relaxed">
            Each complete clause is evaluated in context for{' '}
            <span className="font-medium text-[var(--text)]">entailment</span>,{' '}
            <span className="font-medium text-[var(--text)]">contradiction (negation)</span>, and{' '}
            <span className="font-medium text-[var(--text)]">conditional framing</span> — not simple
            keyword counts.
          </p>
        </div>

        {/* 10 Multi-label Privacy Practice Categories */}
        <ul
          className="flex flex-wrap gap-1.5"
          aria-label="Ten tracked privacy practice categories"
        >
          {PRIVACY_TAXONOMY.map((cat) => (
            <li
              key={cat.key}
              title={cat.description}
              className={`rounded-lg border px-2.5 py-1 font-mono text-[10.5px] transition-colors ${
                isLight
                  ? 'border-[#6d28d9]/20 bg-[#f3ecfa] text-[#3b1e5a]'
                  : 'border-[#c084fc]/24 bg-[#140920]/80 text-[#e2d5f0]'
              }`}
            >
              {cat.shortLabel}
            </li>
          ))}
        </ul>

        {/* Transparent Scoring Rubric */}
        <section
          className={`rounded-2xl border p-3.5 space-y-2 transition-colors ${
            isLight
              ? 'border-[#6d28d9]/16 bg-white/85'
              : 'border-white/10 bg-[#0b0513]/75'
          }`}
        >
          <h3
            className={`text-[11px] font-mono uppercase tracking-[0.14em] ${
              isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'
            }`}
          >
            Transparent Clause Rubric
          </h3>
          <div className="grid grid-cols-2 gap-1.5 font-mono text-[10.5px]">
            <span className={isLight ? 'text-[#be123c] font-medium' : 'text-[#ff8fa3]'}>
              High Risk: {SCORE_WEIGHTS.high} pts
            </span>
            <span className={isLight ? 'text-[#b45309] font-medium' : 'text-[#ffd88a]'}>
              Medium: {SCORE_WEIGHTS.medium} pts
            </span>
            <span className={isLight ? 'text-[#6d28d9] font-medium' : 'text-[#c4b5fd]'}>
              Low Risk: {SCORE_WEIGHTS.low} pts
            </span>
            <span className={isLight ? 'text-[#047857] font-medium' : 'text-[#8ef0cc]'}>
              Protective: +{SCORE_WEIGHTS.safe} (cap +{SCORE_WEIGHTS.safeCap})
            </span>
            <span className="col-span-2 text-[var(--text-muted)]">
              Uncertain / insufficient evidence: 0 pts
            </span>
          </div>
        </section>

        {/* Honest Model Provenance Card */}
        <section
          className={`rounded-2xl border p-3.5 space-y-2 transition-colors ${
            isLight
              ? 'border-[#6d28d9]/18 bg-white/88'
              : 'border-[#c084fc]/20 bg-[#0b0513]/80'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[var(--text)]">
            <Cpu
              className={`h-4 w-4 shrink-0 ${isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'}`}
              aria-hidden="true"
            />
            <span>Model Provenance</span>
          </div>
          <dl className="space-y-1 text-[11px] text-[var(--text-muted)] leading-snug">
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-faint)]">Model</dt>
              <dd className="font-mono text-[var(--text)] text-right truncate">
                nli-deberta-v3-xsmall
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-faint)]">Format</dt>
              <dd className="font-mono text-[var(--text)]">
                ONNX {MODEL_CONFIG.dtype} ({MODEL_CONFIG.approxDownloadLabel})
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-faint)]">License</dt>
              <dd className="font-mono text-[var(--text)]">{MODEL_CONFIG.license} (upstream)</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[var(--text-faint)]">Cache</dt>
              <dd className="font-mono text-[var(--text)]">
                {modelCached === true
                  ? 'Cached locally'
                  : modelCached === false
                    ? '1st run downloads'
                    : 'Checking…'}
              </dd>
            </div>
          </dl>
          <p
            className={`flex items-start gap-1.5 pt-1 text-[10.5px] text-[var(--text-muted)] leading-relaxed border-t ${
              isLight ? 'border-[#6d28d9]/12' : 'border-white/[0.07]'
            }`}
          >
            <Info
              className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${isLight ? 'text-[#d97706]' : 'text-[#ffb020]'}`}
              aria-hidden="true"
            />
            <span>
              General zero-shot NLI model trained on MNLI &amp; SNLI —{' '}
              <strong className="text-[var(--text)] font-semibold">not</strong> specifically trained
              on privacy policies or OPP-115.
            </span>
          </p>
        </section>

        {/* Privacy boundary */}
        <div
          className={`rounded-2xl border p-3.5 space-y-1.5 transition-colors ${
            isLight
              ? 'border-[#047857]/24 bg-[#ecfdf5]/92'
              : 'border-[#34e5a6]/22 bg-[#081b15]/65'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-heading font-semibold text-[var(--text)]">
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${isLight ? 'text-[#047857]' : 'text-[#34e5a6]'}`}
              aria-hidden="true"
            />
            <span>Policy text stays in browser</span>
          </div>
          <p
            className={`text-[11px] leading-relaxed ${
              isLight ? 'text-[#1f4d3f]' : 'text-[#a99cb8]'
            }`}
          >
            Only ONNX model weights are fetched once from Hugging Face CDN and cached locally. Your
            privacy policy text is never uploaded anywhere.
          </p>
        </div>

        <div className="flex items-start gap-2 pt-1 text-[11px] text-[var(--text-muted)] leading-relaxed border-t border-hairline">
          <Lock
            className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${isLight ? 'text-[#6d28d9]' : 'text-[#a78bfa]'}`}
            aria-hidden="true"
          />
          <p>
            Educational &amp; research privacy analysis — not legal advice. Model outputs are raw
            uncalibrated NLI signals, not guarantees of compliance.
          </p>
        </div>
      </aside>
    </ScrollReveal>
  );
}
