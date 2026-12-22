import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import { AnimatedRadar } from '../motion';
import { FooterWordmark } from '../landing/FooterWordmark';
import { useTheme } from '../../context/ThemeContext';

export interface FooterProps {
  className?: string;
}

export function Footer({ className = '' }: FooterProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const handleAboutClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const scrollToTarget = () => {
      const target =
        document.getElementById('how-it-works') ?? document.getElementById('why');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (location.pathname !== '/') {
      navigate('/#how-it-works');
      window.setTimeout(scrollToTarget, 260);
    } else {
      window.history.replaceState(null, '', '/#how-it-works');
      scrollToTarget();
    }
  };

  return (
    <footer
      className={`relative z-10 mt-20 border-t backdrop-blur-xl transition-colors duration-300 ${
        isLight
          ? 'border-[#5b2182]/14 bg-[#f2ebf8]/82'
          : 'border-[#c084fc]/15 bg-[#020104]/85'
      } ${className}`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12">
        <div
          className={`grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b ${
            isLight ? 'border-[#5b2182]/10' : 'border-white/[0.06]'
          }`}
        >
          {/* Brand column */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <AnimatedRadar size={32} variant="violet" intensity="subtle" showBlips={false} />
              <div>
                <span className={`block font-display font-bold text-base tracking-tight ${isLight ? 'text-[#190e24]' : 'text-[#f4eff8]'}`}>
                  Clause<span className={isLight ? 'text-[#d9143f]' : 'text-[#ff2e4c]'}>Radar</span>
                </span>
                <span className={`block font-mono text-[10px] uppercase tracking-[0.16em] ${isLight ? 'text-[#5b4770]' : 'text-[#a99cb8]'}`}>
                  Privacy Policy Risk Analyzer
                </span>
              </div>
            </Link>
            <p className={`text-sm max-w-sm leading-relaxed ${isLight ? 'text-[#524066]' : 'text-[#a99cb8]'}`}>
              On-device semantic privacy-clause analysis powered by quantized DeBERTa-v3 NLI inside a browser Web Worker. Policy text never leaves your device.
            </p>
            <div
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border font-mono text-[11px] ${
                isLight
                  ? 'border-[#047857]/25 bg-[#d1fae5]/70 text-[#065f46]'
                  : 'border-[#34e5a6]/25 bg-[#34e5a6]/[0.07] text-[#34e5a6]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>100% client-side · privacy-first</span>
            </div>
          </div>

          {/* Navigation column */}
          <div className="md:col-span-3 space-y-3">
            <p className={`font-heading text-xs font-semibold uppercase tracking-[0.16em] ${isLight ? 'text-[#5b4770]' : 'text-[#a99cb8]'}`}>
              Navigate
            </p>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'Scanner', to: '/scanner' },
                { label: 'Latest Report', to: '/results' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className={`transition-colors ${
                      isLight
                        ? 'text-[#311d47] hover:text-[#d9143f]'
                        : 'text-[#f4eff8]/80 hover:text-[#ff526b]'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="/#how-it-works"
                  onClick={handleAboutClick}
                  className={`transition-colors ${
                    isLight
                      ? 'text-[#311d47] hover:text-[#d9143f]'
                      : 'text-[#f4eff8]/80 hover:text-[#ff526b]'
                  }`}
                >
                  How It Works
                </a>
              </li>
            </ul>
          </div>

          {/* Engine transparency column */}
          <div className="md:col-span-4 space-y-3">
            <p className={`font-heading text-xs font-semibold uppercase tracking-[0.16em] ${isLight ? 'text-[#5b4770]' : 'text-[#a99cb8]'}`}>
              Local Engine Guarantee
            </p>
            <div
              className={`rounded-2xl border p-4 space-y-2 ${
                isLight
                  ? 'border-[#5b2182]/14 bg-white/80'
                  : 'border-[#c084fc]/15 bg-[#0c0614]/80'
              }`}
            >
              <div className={`flex items-center gap-2 text-xs font-mono ${isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'}`}>
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Zero network transmission</span>
              </div>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-[#524066]' : 'text-[#a99cb8]'}`}>
                Documents stay in memory and optional browser{' '}
                <code className={`font-mono ${isLight ? 'text-[#190e24]' : 'text-[#f4eff8]/85'}`}>
                  sessionStorage
                </code>{' '}
                so navigating between pages preserves your scan results.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p className={`font-mono text-[11px] max-w-2xl leading-relaxed ${isLight ? 'text-[#6b5880]' : 'text-[#756786]'}`}>
            General zero-shot NLI semantic analysis (not trained on OPP-115 or legal corpora) — not legal advice. Built for educational / research demonstration.
          </p>
          <p className={`font-mono text-[11px] shrink-0 ${isLight ? 'text-[#524066]' : 'text-[#a99cb8]'}`}>
            Created by{' '}
            <span className={`font-semibold tracking-wide ${isLight ? 'text-[#d9143f]' : 'text-[#ff526b]'}`}>
              Devansh Chauhan
            </span>
          </p>
        </div>
        {/* Monumental cursor-masked brand wordmark */}
        <FooterWordmark />
      </div>
    </footer>
  );
}
