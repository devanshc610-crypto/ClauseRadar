import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

export interface SpotlightCursorProps {
  enabled?: boolean;
  className?: string;
}

export function SpotlightCursor({ enabled = true, className = '' }: SpotlightCursorProps) {
  const shouldReduceMotion = useReducedMotion();
  const { theme, paletteMeta } = useTheme();
  const isLight = theme === 'light';
  const washRgb = isLight ? paletteMeta.lightCanvas.link : paletteMeta.darkCanvas.link;
  const coreRgb = isLight ? paletteMeta.lightCanvas.cursorLink : paletteMeta.darkCanvas.cursorLink;
  const [canHover, setCanHover] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled || shouldReduceMotion || !canHover) return;

    let rafId: number | null = null;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let initialized = false;

    const tick = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      document.documentElement.style.setProperty('--mx', `${currentX.toFixed(1)}px`);
      document.documentElement.style.setProperty('--my', `${currentY.toFixed(1)}px`);

      const settled = Math.abs(targetX - currentX) < 0.3 && Math.abs(targetY - currentY) < 0.3;
      rafId = settled ? null : requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!initialized) {
        initialized = true;
        currentX = targetX;
        currentY = targetY;
        document.documentElement.style.setProperty('--mx', `${currentX.toFixed(1)}px`);
        document.documentElement.style.setProperty('--my', `${currentY.toFixed(1)}px`);
        setActive(true);
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerLeave = () => setActive(false);
    const onPointerEnter = () => {
      if (initialized) setActive(true);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    document.addEventListener('mouseenter', onPointerEnter);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      document.removeEventListener('mouseenter', onPointerEnter);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [enabled, shouldReduceMotion, canHover]);

  if (!enabled || shouldReduceMotion || !canHover) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[1] overflow-hidden transition-opacity duration-500 ${
        active ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    >
      {/* Broad ambient wash */}
      <div
        className="absolute left-0 top-0 h-[820px] w-[820px] rounded-full will-change-transform transition-[background] duration-300"
        style={{
          background: isLight
            ? `radial-gradient(circle, rgba(${washRgb}, 0.1) 0%, rgba(${coreRgb}, 0.055) 38%, transparent 72%)`
            : `radial-gradient(circle, rgba(${washRgb}, 0.16) 0%, rgba(${coreRgb}, 0.1) 38%, transparent 72%)`,
          transform: 'translate3d(calc(var(--mx, 50vw) - 410px), calc(var(--my, 50vh) - 410px), 0)',
          filter: 'blur(28px)',
        }}
      />
      {/* Focused luminous core */}
      <div
        className="absolute left-0 top-0 h-[300px] w-[300px] rounded-full will-change-transform transition-[background] duration-300"
        style={{
          background: isLight
            ? `radial-gradient(circle, rgba(${coreRgb}, 0.09) 0%, rgba(${washRgb}, 0.045) 46%, transparent 76%)`
            : `radial-gradient(circle, rgba(${coreRgb}, 0.17) 0%, rgba(${washRgb}, 0.07) 45%, transparent 76%)`,
          transform: 'translate3d(calc(var(--mx, 50vw) - 150px), calc(var(--my, 50vh) - 150px), 0)',
          filter: 'blur(14px)',
        }}
      />
    </div>
  );
}
