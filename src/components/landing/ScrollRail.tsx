import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const SECTIONS = [
  { id: 'hero-heading', label: 'Hero', scrollTop: true },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'features', label: 'Capabilities' },
  { id: 'why', label: 'Why ClauseRadar' },
  { id: 'final-cta-heading', label: 'Start Scanning' },
] as const;

export function ScrollRail() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);

  useEffect(() => {
    const updateActive = () => {
      const marker = window.scrollY + window.innerHeight * 0.36;
      let current: string = SECTIONS[0].id;
      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) current = sec.id;
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  const jumpTo = (id: string, scrollTop?: boolean) => {
    if (scrollTop) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label="Page sections"
      className="fixed right-5 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col items-end gap-3"
    >
      {SECTIONS.map((sec) => {
        const active = activeId === sec.id;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => jumpTo(sec.id, 'scrollTop' in sec ? sec.scrollTop : false)}
            aria-label={`Jump to ${sec.label}`}
            aria-current={active ? 'true' : undefined}
            className="group flex items-center gap-2.5 cursor-pointer py-0.5 focus-visible:outline-none"
          >
            <span
              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] tracking-wide transition-all duration-200 ${
                active
                  ? isLight
                    ? 'opacity-100 translate-x-0 border-[#6d28d9]/30 bg-white/90 text-[#190e24] shadow-sm'
                    : 'opacity-100 translate-x-0 border-[#ff526b]/35 bg-[#160a22]/90 text-[#f4eff8]'
                  : isLight
                    ? 'opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 border-[#5b2182]/14 bg-white/85 text-[#524066]'
                    : 'opacity-0 translate-x-2 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 border-white/12 bg-[#12081c]/85 text-[#a99cb8]'
              }`}
            >
              {sec.label}
            </span>
            <motion.span
              animate={{
                scale: active ? 1.35 : 1,
                backgroundColor: active
                  ? isLight
                    ? '#d9143f'
                    : '#ff2e4c'
                  : isLight
                    ? 'rgba(91, 33, 130, 0.28)'
                    : 'rgba(192, 132, 252, 0.35)',
              }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              className="block h-2 w-2 rounded-full ring-2 ring-transparent group-hover:scale-125 group-focus-visible:ring-[#ff2e4c]"
              style={{
                boxShadow: active
                  ? isLight
                    ? '0 0 10px rgba(217,20,63,0.55)'
                    : '0 0 12px rgba(255,46,76,0.8)'
                  : 'none',
              }}
            />
          </button>
        );
      })}
    </nav>
  );
}
