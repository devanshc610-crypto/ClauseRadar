import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';

/**
 * Contextual spring-following pill badge rendered near the cursor when
 * hovering any element annotated with `data-cursor-label="PING"` (etc.).
 * Automatically disabled on touch devices and when reduced motion is enabled.
 */
export function CursorBadge() {
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  const rawX = useMotionValue(-120);
  const rawY = useMotionValue(-120);
  const x = useSpring(rawX, { stiffness: 420, damping: 32, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 420, damping: 32, mass: 0.35 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!canHover || shouldReduceMotion) return;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      rawX.set(event.clientX + 18);
      rawY.set(event.clientY + 18);

      const target = event.target as HTMLElement | null;
      const tagged = target?.closest?.('[data-cursor-label]') as HTMLElement | null;
      const nextLabel = tagged?.getAttribute('data-cursor-label')?.trim() || null;
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onLeave = () => setLabel(null);
    const onPointerDown = () => {
      // keep subtle feedback, hide badge briefly during modal opens
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onLeave, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onLeave);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [canHover, shouldReduceMotion, rawX, rawY]);

  if (!canHover || shouldReduceMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-[70]"
    >
      <AnimatePresence mode="wait">
        {label && (
          <motion.div
            key={label}
            initial={{ opacity: 0, scale: 0.72, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.72, y: 2 }}
            transition={{ type: 'spring', stiffness: 460, damping: 28 }}
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md"
            style={{
              borderColor: 'rgba(var(--brand-rgb-b), 0.65)',
              backgroundImage:
                'linear-gradient(135deg, rgba(var(--brand-rgb-a), 0.88), rgba(var(--brand-rgb-b), 0.88))',
              boxShadow: '0 8px 24px -6px rgba(var(--brand-rgb-b), 0.65)',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_6px_#fff]" />
            <span>{label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
