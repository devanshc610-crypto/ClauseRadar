import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  Home,
  Radar,
  BarChart3,
  Sun,
  Moon,
  Sparkles,
  Copy,
  Trash2,
  Compass,
  ShieldAlert,
  ArrowRight,
  CornerDownLeft,
  Palette,
} from 'lucide-react';
import { PALETTES, useTheme } from '../../context/ThemeContext';
import { useAnalysis } from '../../context/AnalysisContext';
import { useToast } from '../../context/ToastContext';
import { SAMPLE_POLICY } from '../../lib/analyzer';
import { formatSemanticReportText } from '../../lib/semantic';
import { copyTextToClipboard } from '../results/types';

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  group: 'Navigate' | 'Quick Actions' | 'Top Findings';
  label: string;
  subtitle: string;
  icon: typeof Home;
  keywords: string;
  badge?: string;
  onSelect: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const { theme, toggleTheme, palette, setPalette } = useTheme();
  const { result, setPolicyText, setFileName, clearAnalysis, hasResult, policyText } = useAnalysis();
  const { showToast } = useToast();
  const isLight = theme === 'light';

  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const scrollToSection = (sectionId: string) => {
    const go = () => {
      const target = document.getElementById(sectionId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      window.setTimeout(go, 240);
    } else {
      window.history.replaceState(null, '', `/#${sectionId}`);
      go();
    }
  };

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      {
        id: 'nav-home',
        group: 'Navigate',
        label: 'Go to Home',
        subtitle: 'Hero experience & overview',
        icon: Home,
        keywords: 'home landing hero start',
        onSelect: () => navigate('/'),
      },
      {
        id: 'nav-scanner',
        group: 'Navigate',
        label: 'Open Privacy Scanner',
        subtitle: 'Paste a policy or upload a .txt file',
        icon: Radar,
        keywords: 'scanner analyze upload paste policy',
        onSelect: () => navigate('/scanner'),
      },
      {
        id: 'nav-results',
        group: 'Navigate',
        label: 'View Latest Results',
        subtitle: hasResult
          ? `Score ${result?.score}/100 (Grade ${result?.gradeInfo.grade})`
          : 'No saved report yet',
        icon: BarChart3,
        keywords: 'results report score findings breakdown',
        badge: hasResult ? `${result?.score}/100` : undefined,
        onSelect: () => navigate('/results'),
      },
      {
        id: 'nav-how',
        group: 'Navigate',
        label: 'Jump to How It Works',
        subtitle: 'Three-step semantic inspection overview',
        icon: Compass,
        keywords: 'about how it works steps',
        onSelect: () => scrollToSection('how-it-works'),
      },
      {
        id: 'nav-features',
        group: 'Navigate',
        label: 'Jump to Capabilities',
        subtitle: 'Open formula, context extraction & grading',
        icon: Compass,
        keywords: 'features capabilities formula dictionary',
        onSelect: () => scrollToSection('features'),
      },
      {
        id: 'act-sample',
        group: 'Quick Actions',
        label: 'Load Sample Policy in Scanner',
        subtitle: 'Populates the demo document without auto-running',
        icon: Sparkles,
        keywords: 'sample demo example test load',
        onSelect: () => {
          setPolicyText(SAMPLE_POLICY);
          setFileName('sample-privacy-policy.txt');
          navigate('/scanner');
          showToast('Sample policy loaded — ready to analyze.', 'info');
        },
      },
      {
        id: 'act-theme',
        group: 'Quick Actions',
        label: isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode',
        subtitle: isLight
          ? 'Return to deep obsidian theme'
          : 'Switch to frosted alabaster light theme',
        icon: isLight ? Moon : Sun,
        keywords: 'theme dark light mode color switch toggle',
        onSelect: () => {
          toggleTheme();
          showToast(
            isLight ? 'Switched to Dark Mode.' : 'Switched to Light Mode.',
            'info'
          );
        },
      },
      ...PALETTES.map((p) => ({
        id: `palette-${p.id}`,
        group: 'Quick Actions' as const,
        label: `Color Theme: ${p.label}`,
        subtitle: p.description,
        icon: Palette,
        keywords: `color palette accent theme ${p.label} ${p.id} ${p.description}`,
        badge: palette === p.id ? 'Active' : undefined,
        onSelect: () => {
          setPalette(p.id);
          showToast(`Color theme: ${p.label}`, 'info');
        },
      })),
    ];

    if (result) {
      list.push({
        id: 'act-copy',
        group: 'Quick Actions',
        label: 'Copy Latest Semantic Report',
        subtitle: 'Copy full text report to clipboard',
        icon: Copy,
        keywords: 'copy export clipboard report text',
        onSelect: () => {
          void copyTextToClipboard(formatSemanticReportText(result)).then((ok) => {
            showToast(
              ok ? 'Semantic report copied to clipboard.' : 'Could not copy report.',
              ok ? 'success' : 'warning'
            );
          });
        },
      });
    }

    if (policyText || hasResult) {
      list.push({
        id: 'act-clear',
        group: 'Quick Actions',
        label: 'Clear Draft & Saved Report',
        subtitle: 'Wipes sessionStorage text and results locally',
        icon: Trash2,
        keywords: 'clear reset delete wipe draft',
        onSelect: () => {
          clearAnalysis();
          showToast('Local draft and report cleared.', 'info');
        },
      });
    }

    if (result && result.findings.length > 0) {
      for (const f of result.findings.slice(0, 4)) {
        list.push({
          id: `finding-${f.id}`,
          group: 'Top Findings',
          label: f.excerpt.slice(0, 62) + (f.excerpt.length > 62 ? '…' : ''),
          subtitle: `${f.riskLabel} · ${f.primaryCategoryLabel}`,
          icon: ShieldAlert,
          keywords: `${f.excerpt} ${f.riskLabel} ${f.primaryCategoryLabel} ${f.stanceLabel}`,
          badge: `${f.scoreDelta > 0 ? `+${f.scoreDelta}` : f.scoreDelta} pts`,
          onSelect: () => {
            navigate('/results');
            window.setTimeout(() => {
              document
                .getElementById('detailed-findings')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 220);
          },
        });
      }
    }

    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasResult, result, isLight, palette, policyText, location.pathname]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (event.key === 'Enter' && filtered[activeIndex]) {
        event.preventDefault();
        filtered[activeIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, activeIndex, onClose]);

  const grouped = useMemo(() => {
    const order: CommandItem['group'][] = ['Navigate', 'Quick Actions', 'Top Findings'];
    return order
      .map((group) => ({
        group,
        entries: filtered
          .map((item, globalIdx) => ({ item, globalIdx }))
          .filter(({ item }) => item.group === group),
      }))
      .filter((g) => g.entries.length > 0);
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh]"
          style={{
            backgroundColor: isLight ? 'rgba(25, 14, 36, 0.34)' : 'rgba(2, 1, 4, 0.72)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-xl overflow-hidden rounded-3xl border shadow-2xl ${
              isLight
                ? 'border-[#5b2182]/18 bg-white/95 text-[#190e24] shadow-[0_32px_80px_-20px_rgba(45,18,64,0.38)]'
                : 'border-[#c084fc]/28 bg-[#0b0613]/95 text-[#f4eff8] shadow-[0_36px_90px_-20px_rgba(0,0,0,0.95),0_0_40px_-14px_rgba(157,78,221,0.35)]'
            }`}
          >
            {/* Search Input */}
            <div
              className={`flex items-center gap-3 border-b px-5 py-4 ${
                isLight ? 'border-[#5b2182]/12' : 'border-white/[0.08]'
              }`}
            >
              <Search
                className={`h-4.5 w-4.5 shrink-0 ${isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'}`}
                aria-hidden="true"
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, actions, or findings…"
                aria-label="Search commands"
                className={`w-full bg-transparent text-sm sm:text-[15px] font-heading outline-none ${
                  isLight
                    ? 'text-[#190e24] placeholder:text-[#75618a]'
                    : 'text-[#f4eff8] placeholder:text-[#6b5f7a]'
                }`}
              />
              <kbd
                className={`hidden sm:inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[10px] ${
                  isLight
                    ? 'border-[#5b2182]/18 bg-[#f4effa] text-[#524066]'
                    : 'border-white/15 bg-white/[0.05] text-[#a99cb8]'
                }`}
              >
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[52vh] overflow-y-auto p-2.5 space-y-3">
              {grouped.length === 0 ? (
                <p
                  className={`py-8 text-center text-sm ${
                    isLight ? 'text-[#75618a]' : 'text-[#a99cb8]'
                  }`}
                >
                  No commands matched &ldquo;{query}&rdquo;.
                </p>
              ) : (
                grouped.map(({ group, entries }) => (
                  <div key={group} className="space-y-1">
                    <p
                      className={`px-3 pt-1 font-mono text-[10px] uppercase tracking-[0.16em] ${
                        isLight ? 'text-[#75618a]' : 'text-[#6b5f7a]'
                      }`}
                    >
                      {group}
                    </p>
                    {entries.map(({ item, globalIdx }) => {
                      const Icon = item.icon;
                      const selected = globalIdx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(globalIdx)}
                          onClick={() => {
                            item.onSelect();
                            onClose();
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                            selected
                              ? isLight
                                ? 'bg-gradient-to-r from-[#6d28d9]/12 to-[#be123c]/10 text-[#190e24] ring-1 ring-[#6d28d9]/25'
                                : 'bg-gradient-to-r from-[#2d1240]/90 to-[#5c102b]/65 text-white ring-1 ring-[#ff526b]/35'
                              : isLight
                                ? 'text-[#312042] hover:bg-[#5b2182]/[0.05]'
                                : 'text-[#e2d5f0] hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                                selected
                                  ? isLight
                                    ? 'border-[#6d28d9]/30 bg-white text-[#6d28d9]'
                                    : 'border-[#ff526b]/40 bg-[#ff2e4c]/18 text-[#ff8fa3]'
                                  : isLight
                                    ? 'border-[#5b2182]/12 bg-[#f6f2fa] text-[#524066]'
                                    : 'border-white/10 bg-white/[0.04] text-[#a99cb8]'
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-heading text-sm font-medium">
                                {item.label}
                              </p>
                              <p
                                className={`truncate text-xs ${
                                  isLight ? 'text-[#75618a]' : 'text-[#a99cb8]'
                                }`}
                              >
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {item.badge && (
                              <span
                                className={`rounded-md px-2 py-0.5 font-mono text-[10.5px] font-semibold ${
                                  isLight
                                    ? 'bg-[#ede3f7] text-[#5b21b6]'
                                    : 'bg-white/[0.08] text-[#d8b4fe]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                            {selected && (
                              <ArrowRight
                                className={`h-3.5 w-3.5 ${isLight ? 'text-[#be123c]' : 'text-[#ff526b]'}`}
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer Hints */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 font-mono text-[10px] ${
                isLight
                  ? 'border-[#5b2182]/10 bg-[#f6f2fa]/70 text-[#75618a]'
                  : 'border-white/[0.06] bg-[#06030b]/80 text-[#6b5f7a]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-current/25 px-1">↑</kbd>
                  <kbd className="rounded border border-current/25 px-1">↓</kbd> navigate
                </span>
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> select
                </span>
              </div>
              <span>ClauseRadar Quick Jump</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
