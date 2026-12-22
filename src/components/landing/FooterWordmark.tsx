import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

/**
 * Monumental low-opacity "CLAUSERADAR" display wordmark at the bottom of the footer
 * with a cursor-masked spotlight gradient reveal.
 */
export function FooterWordmark() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [canHover, setCanHover] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!canHover || shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setSpot({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
  };

  const textBaseClass =
    'select-none whitespace-nowrap text-center font-display font-extrabold uppercase leading-[0.9] tracking-[-0.02em] text-[clamp(1.55rem,6.9vw,5.85rem)]';

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      aria-hidden="true"
      className="relative mt-6 w-full overflow-hidden pt-2 pb-1 sm:pb-2"
    >
      {/* Subtle ghost base wordmark */}
      <div
        className={textBaseClass}
        style={{
          color: isLight ? 'rgba(25, 14, 36, 0.045)' : 'rgba(244, 239, 248, 0.042)',
        }}
      >
        ClauseRadar
      </div>

      {/* Cursor-masked luminous gradient reveal */}
      {canHover && !shouldReduceMotion && (
        <div
          className={`${textBaseClass} pointer-events-none absolute inset-x-0 top-2 transition-opacity duration-300`}
          style={{
            opacity: spot.active ? 1 : 0,
            backgroundImage:
              'linear-gradient(110deg, var(--brand-a-soft), var(--brand-b), var(--brand-b-soft))',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            WebkitMaskImage: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, #000 0%, rgba(0,0,0,0.65) 38%, transparent 72%)`,
            maskImage: `radial-gradient(240px circle at ${spot.x}% ${spot.y}%, #000 0%, rgba(0,0,0,0.65) 38%, transparent 72%)`,
          }}
        >
          ClauseRadar
        </div>
      )}

      {/* Subtle ambient rim line underneath */}
      <div
        className="mx-auto mt-1 h-px w-full max-w-5xl opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent, rgba(var(--brand-rgb-a), 0.55), rgba(var(--brand-rgb-b), 0.6), transparent)',
        }}
      />
    </div>
  );
}
