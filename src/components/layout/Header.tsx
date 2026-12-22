import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Menu, X, ShieldCheck, ArrowRight, Sun, Moon, Search, Volume2, VolumeX } from 'lucide-react';
import { AnimatedRadar, MagneticButton } from '../motion';
import { CommandPalette } from './CommandPalette';
import { PalettePicker } from './PalettePicker';
import { useAnalysis } from '../../context/AnalysisContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { useSound } from '../../context/SoundContext';

export interface HeaderProps {
  className?: string;
}

interface NavItem {
  label: string;
  to: string;
  isHash?: boolean;
  hashId?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Scanner', to: '/scanner' },
  { label: 'About', to: '/#how-it-works', isHash: true, hashId: 'how-it-works' },
];

export function Header({ className = '' }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { status } = useAnalysis();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const { enabled: soundEnabled, toggleSound, playSwitch } = useSound();
  const isLight = theme === 'light';
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Global Cmd/Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleTheme = () => {
    playSwitch();
    toggleTheme();
    showToast(isLight ? 'Switched to Dark Mode.' : 'Switched to Light Mode.', 'info');
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    toggleSound();
    showToast(next ? 'Sonar sound effects enabled.' : 'Sound effects muted.', 'info');
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleAboutClick = (event: React.MouseEvent<HTMLElement>) => {
    event.preventDefault();
    setMobileOpen(false);

    const scrollToTarget = () => {
      const target =
        document.getElementById('how-it-works') ?? document.getElementById('why');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (location.pathname !== '/') {
      navigate('/#how-it-works');
      window.setTimeout(scrollToTarget, 260);
    } else {
      window.history.replaceState(null, '', '/#how-it-works');
      scrollToTarget();
    }
  };

  const isNavActive = (item: NavItem) => {
    if (item.isHash) {
      return location.pathname === '/' && (location.hash === '#how-it-works' || location.hash === '#why');
    }
    if (item.to === '/') {
      return location.pathname === '/' && location.hash !== '#how-it-works' && location.hash !== '#why';
    }
    return location.pathname === item.to;
  };

  const statusMeta =
    status === 'scanning'
      ? { label: 'analyzing', dotClass: 'bg-[#ff2e4c] shadow-[0_0_10px_#ff2e4c] animate-pulse' }
      : status === 'error'
        ? { label: 'model error', dotClass: 'bg-[#ffb020] shadow-[0_0_8px_#ffb020]' }
        : status === 'done'
          ? { label: 'ready', dotClass: 'bg-[#34e5a6] shadow-[0_0_10px_#34e5a6]' }
          : { label: 'local ai', dotClass: isLight ? 'bg-[#7c3aed] shadow-[0_0_8px_rgba(124,58,237,0.55)]' : 'bg-[#c084fc] shadow-[0_0_8px_#c084fc]' };

  const renderThemeIcon = () => (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={theme}
        initial={shouldReduceMotion ? { opacity: 1 } : { rotate: -70, scale: 0.55, opacity: 0 }}
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { rotate: 70, scale: 0.55, opacity: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="inline-flex items-center justify-center"
      >
        {isLight ? (
          <Moon className="w-[17px] h-[17px] text-[#5b21b6]" aria-hidden="true" />
        ) : (
          <Sun className="w-[17px] h-[17px] text-[#ffd180]" aria-hidden="true" />
        )}
      </motion.span>
    </AnimatePresence>
  );

  return (
    <>
    <header
      className={`sticky top-0 z-30 transition-all duration-300 ${
        scrolled
          ? isLight
            ? 'bg-[#f6f2fa]/88 backdrop-blur-xl border-b border-[#5b2182]/14 shadow-[0_12px_36px_-26px_rgba(45,18,64,0.28)]'
            : 'bg-[#020104]/86 backdrop-blur-xl border-b border-[#c084fc]/16 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.95)]'
          : isLight
            ? 'bg-[#f6f2fa]/58 backdrop-blur-md border-b border-[#5b2182]/[0.08]'
            : 'bg-[#020104]/48 backdrop-blur-md border-b border-white/[0.05]'
      } ${className}`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-3 lg:gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-3 group shrink-0 rounded-xl pr-1"
          aria-label="ClauseRadar home"
        >
          <AnimatedRadar
            size={36}
            variant={status === 'scanning' ? 'crimson' : 'default'}
            intensity={status === 'scanning' ? 'intense' : 'normal'}
            showBlips={false}
          />
          <div className="leading-tight">
            <span
              className={`block font-display font-bold text-[17px] tracking-tight transition-colors ${
                isLight ? 'text-[#190e24] group-hover:text-[#0f0717]' : 'text-[#f4eff8] group-hover:text-white'
              }`}
            >
              Clause<span style={{ color: 'var(--brand-b)' }}>Radar</span>
            </span>
            <span className={`block font-mono text-[10px] uppercase tracking-[0.16em] ${isLight ? 'text-[#5b4770]' : 'text-[#a99cb8]'}`}>
              privacy risk engine
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-1 rounded-full p-1 backdrop-blur-md border transition-colors ${
            isLight
              ? 'border-[#5b2182]/14 bg-white/75 shadow-[0_8px_24px_-18px_rgba(45,18,64,0.28)]'
              : 'border-[#c084fc]/16 bg-[#07030c]/75'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item);
            return (
              <MagneticButton
                key={item.label}
                to={item.isHash ? undefined : item.to}
                href={item.isHash ? item.to : undefined}
                onClick={item.isHash ? handleAboutClick : undefined}
                strength={0.2}
                maxDistance={5}
                radius={14}
                className={`relative px-3 lg:px-4 py-1.5 rounded-full text-sm font-heading font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'text-white'
                    : isLight
                      ? 'text-[#524066] hover:text-[#190e24]'
                      : 'text-[#a99cb8] hover:text-[#f4eff8]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="header-nav-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full border border-white/25"
                    style={{
                      backgroundImage: 'linear-gradient(135deg, var(--brand-a), var(--brand-b))',
                      boxShadow: '0 6px 20px -6px rgba(var(--brand-rgb-b), 0.55)',
                    }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </MagneticButton>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden md:flex items-center gap-2 lg:gap-2.5 shrink-0">
          <div
            className={`hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full font-mono text-[11px] border transition-colors ${
              isLight
                ? 'border-[#5b2182]/14 bg-white/80 text-[#524066]'
                : 'border-[#c084fc]/16 bg-[#0d0616]/78 text-[#a99cb8]'
            }`}
            title="100% client-side — no document data leaves your browser"
          >
            <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} />
            <span className={isLight ? 'text-[#190e24]' : 'text-[#f4eff8]/90'}>{statusMeta.label}</span>
            <ShieldCheck className={`w-3.5 h-3.5 ${isLight ? 'text-[#059669]' : 'text-[#34e5a6]'}`} aria-hidden="true" />
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open command palette (Ctrl+K)"
            title="Quick jump (Ctrl+K)"
            className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border font-mono text-[11px] cursor-pointer transition-all duration-200 ${
              isLight
                ? 'border-[#5b2182]/16 bg-white/85 text-[#524066] hover:border-[#6d28d9]/45 hover:text-[#190e24]'
                : 'border-[#c084fc]/20 bg-[#11071a]/82 text-[#a99cb8] hover:border-[#ff526b]/45 hover:text-[#f4eff8]'
            }`}
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <kbd className="text-[10px] opacity-80">Ctrl K</kbd>
          </button>

          <PalettePicker />

          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable subtle sonar sound effects'}
            title={soundEnabled ? 'Sonar sound: ON (click to mute)' : 'Sonar sound: OFF (click to enable)'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border cursor-pointer transition-all duration-200 ${
              soundEnabled
                ? isLight
                  ? 'border-[var(--brand-a)]/55 bg-white text-[var(--brand-a)] shadow-[0_6px_18px_-12px_rgba(var(--brand-rgb-a),0.45)]'
                  : 'border-[var(--brand-b)]/55 bg-[var(--brand-b)]/14 text-[var(--brand-b-soft)]'
                : isLight
                  ? 'border-[#5b2182]/16 bg-white/85 text-[#524066] hover:border-[var(--brand-a)] hover:bg-[#ede3f7]'
                  : 'border-[var(--glass-border)] bg-[#0d0714]/82 text-[#a99cb8] hover:border-[var(--brand-b)] hover:text-[#f4eff8]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-[16px] h-[16px]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-[16px] h-[16px]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border cursor-pointer transition-all duration-200 ${
              isLight
                ? 'border-[#5b2182]/16 bg-white/85 hover:border-[var(--brand-a)] hover:bg-[#ede3f7] shadow-[0_6px_18px_-12px_rgba(45,18,64,0.3)]'
                : 'border-[var(--glass-border)] bg-[#0d0714]/82 hover:border-[var(--brand-b)] hover:bg-white/[0.08]'
            }`}
          >
            {renderThemeIcon()}
          </button>

          <MagneticButton
            to="/scanner"
            strength={0.28}
            maxDistance={9}
            radius={18}
            data-cursor-label="SCAN"
            className="whitespace-nowrap px-3.5 lg:px-4 py-2 rounded-xl text-sm font-heading font-semibold text-white border border-white/20 brand-cta-bg transition-shadow gap-1.5"
          >
            <span>Start Scanning</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </MagneticButton>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors ${
              isLight
                ? 'border-[#5b2182]/16 bg-white/85 text-[#190e24]'
                : 'border-[#c084fc]/20 bg-[#14081e]/85 text-[#f4eff8]'
            }`}
          >
            {renderThemeIcon()}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors ${
              isLight
                ? 'border-[#5b2182]/16 bg-white/85 text-[#190e24] hover:border-[#d9143f]/45'
                : 'border-[#c084fc]/20 bg-[#14081e]/85 text-[#f4eff8] hover:border-[#ff2e4c]/50'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`md:hidden overflow-hidden border-t backdrop-blur-2xl ${
              isLight
                ? 'border-[#5b2182]/14 bg-[#f6f2fa]/96'
                : 'border-[#c084fc]/16 bg-[#06030b]/96'
            }`}
          >
            <div className="px-5 py-4 space-y-2">
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(item);
                const cls = `flex items-center justify-between w-full px-4 py-3 rounded-xl font-heading text-sm font-medium transition-colors ${
                  active
                    ? 'text-white border border-white/20 brand-cta-bg'
                    : isLight
                      ? 'text-[#524066] hover:text-[#190e24] hover:bg-[#5b2182]/[0.06] border border-transparent'
                      : 'text-[#a99cb8] hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`;
                return item.isHash ? (
                  <a key={item.label} href={item.to} onClick={handleAboutClick} className={cls}>
                    <span>{item.label}</span>
                  </a>
                ) : (
                  <Link key={item.label} to={item.to} className={cls}>
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className={`pt-2 border-t flex flex-col gap-3 ${isLight ? 'border-[#5b2182]/12' : 'border-white/[0.06]'}`}>
                <PalettePicker inline />

                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border font-mono text-[11px] ${
                      isLight
                        ? 'bg-white/85 border-[#5b2182]/14 text-[#524066]'
                        : 'bg-[#12081c]/75 border-[#c084fc]/15 text-[#a99cb8]'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} />
                    <span>{statusMeta.label} · 100% in browser</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleSound}
                    aria-pressed={soundEnabled}
                    className={`px-3 py-2 rounded-xl border font-mono text-[11px] inline-flex items-center gap-1.5 ${
                      isLight
                        ? 'bg-white/85 border-[#5b2182]/16 text-[#190e24]'
                        : 'bg-[#12081c]/75 border-[#c084fc]/18 text-[#f4eff8]'
                    }`}
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--brand-b)' }} />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 opacity-70" />
                    )}
                    <span>{soundEnabled ? 'SFX' : 'Mute'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleTheme}
                    className={`px-3 py-2 rounded-xl border font-mono text-[11px] inline-flex items-center gap-1.5 ${
                      isLight
                        ? 'bg-white/85 border-[#5b2182]/16 text-[#190e24]'
                        : 'bg-[#12081c]/75 border-[#c084fc]/18 text-[#f4eff8]'
                    }`}
                  >
                    {isLight ? <Moon className="w-3.5 h-3.5 text-[#5b21b6]" /> : <Sun className="w-3.5 h-3.5 text-[#ffd180]" />}
                    <span>{isLight ? 'Dark' : 'Light'}</span>
                  </button>
                </div>

                <Link
                  to="/scanner"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-heading font-semibold text-white border border-white/20 brand-cta-bg"
                >
                  <span>Start Scanning</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle glowing scroll-linked reading progress line */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            scaleX: progressScale,
            transformOrigin: '0% 50%',
            backgroundImage: 'linear-gradient(90deg, var(--brand-a), var(--brand-b), var(--brand-b-soft))',
            boxShadow: '0 0 12px rgba(var(--brand-rgb-b), 0.72), 0 0 4px rgba(var(--brand-rgb-a), 0.55)',
          }}
          className={`pointer-events-none h-[2px] w-full transition-opacity duration-300 ${
            scrolled ? 'opacity-95' : 'opacity-0'
          }`}
        />
      )}
    </header>
    <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
