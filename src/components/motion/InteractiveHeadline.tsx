import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export interface InteractiveHeadlineLine {
  text: string;
  gradient?: boolean;
  className?: string;
}

export interface InteractiveHeadlineProps {
  lines: readonly InteractiveHeadlineLine[];
  className?: string;
  id?: string;
  /** Repulsion radius in px around pointer */
  radius?: number;
  /** Maximum displacement in px */
  maxOffset?: number;
}

interface KineticCharProps {
  char: string;
  gradient?: boolean;
  pointerX: ReturnType<typeof useMotionValue<number>>;
  pointerY: ReturnType<typeof useMotionValue<number>>;
  pointerActive: ReturnType<typeof useMotionValue<number>>;
  radius: number;
  maxOffset: number;
  entryDelay: number;
  interactive: boolean;
  shouldReduceMotion: boolean;
}

function KineticChar({
  char,
  gradient = false,
  pointerX,
  pointerY,
  pointerActive,
  radius,
  maxOffset,
  entryDelay,
  interactive,
  shouldReduceMotion,
}: KineticCharProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotate = useMotionValue(0);
  const rawScale = useMotionValue(1);

  const springCfg = { stiffness: 320, damping: 18, mass: 0.35 };
  const x = useSpring(rawX, springCfg);
  const y = useSpring(rawY, springCfg);
  const rotate = useSpring(rawRotate, { stiffness: 260, damping: 17, mass: 0.4 });
  const scale = useSpring(rawScale, { stiffness: 360, damping: 20, mass: 0.3 });

  useEffect(() => {
    if (!interactive) {
      rawX.set(0);
      rawY.set(0);
      rawRotate.set(0);
      rawScale.set(1);
      return;
    }

    const update = () => {
      const node = ref.current;
      if (!node || pointerActive.get() === 0) {
        rawX.set(0);
        rawY.set(0);
        rawRotate.set(0);
        rawScale.set(1);
        return;
      }

      const rect = node.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = cx - pointerX.get();
      const dy = cy - pointerY.get();
      const dist = Math.hypot(dx, dy);

      if (dist > radius || dist < 0.001) {
        rawX.set(0);
        rawY.set(0);
        rawRotate.set(0);
        rawScale.set(1);
        return;
      }

      // Smooth cubic falloff so letters ripple like liquid mercury under the cursor
      const strength = Math.pow(1 - dist / radius, 1.65);
      const push = strength * maxOffset;
      rawX.set((dx / dist) * push);
      rawY.set((dy / dist) * push * 0.9 - strength * 4);
      rawRotate.set((dx / radius) * strength * 22);
      rawScale.set(1 + strength * 0.16);
    };

    const unsubX = pointerX.on('change', update);
    const unsubY = pointerY.on('change', update);
    const unsubA = pointerActive.on('change', update);
    return () => {
      unsubX();
      unsubY();
      unsubA();
    };
  }, [interactive, pointerX, pointerY, pointerActive, radius, maxOffset, rawX, rawY, rawRotate, rawScale]);

  return (
    <motion.span
      ref={ref}
      aria-hidden="true"
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { y: '108%', opacity: 0 }}
      animate={{ y: '0%', opacity: 1 }}
      transition={{ duration: 0.62, delay: entryDelay, ease: [0.22, 1, 0.36, 1] }}
      style={interactive ? { x, y, rotate, scale } : undefined}
      className={`inline-block will-change-transform ${gradient ? 'brand-gradient-text' : ''}`}
    >
      {char}
    </motion.span>
  );
}

/**
 * Accessible kinetic display headline where individual characters ripple and tilt
 * organically away from the cursor (fine pointers only, respects prefers-reduced-motion).
 */
export function InteractiveHeadline({
  lines,
  className = '',
  id,
  radius = 128,
  maxOffset = 18,
}: InteractiveHeadlineProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [canHover, setCanHover] = useState(false);

  const pointerX = useMotionValue(-9999);
  const pointerY = useMotionValue(-9999);
  const pointerActive = useMotionValue(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const interactive = !shouldReduceMotion && canHover;
  const fullLabel = lines.map((l) => l.text).join(' ');

  let charCounter = 0;

  return (
    <h1
      id={id}
      aria-label={fullLabel}
      onPointerMove={(e) => {
        if (!interactive || e.pointerType === 'touch') return;
        pointerX.set(e.clientX);
        pointerY.set(e.clientY);
        pointerActive.set(1);
      }}
      onPointerLeave={() => {
        pointerActive.set(0);
      }}
      className={`select-none ${interactive ? 'cursor-crosshair' : ''} ${className}`}
    >
      {lines.map((line, lineIdx) => {
        const words = line.text.split(' ');
        const lineBaseDelay = 0.06 + lineIdx * 0.11;

        return (
          <span
            key={lineIdx}
            className={`block overflow-visible pb-1 ${line.className ?? ''}`}
          >
            {words.map((word, wIdx) => {
              const letters = Array.from(word);
              return (
                <span
                  key={`${lineIdx}-${wIdx}`}
                  className="inline-block whitespace-nowrap"
                >
                  {letters.map((char, cIdx) => {
                    const delay = lineBaseDelay + Math.min(charCounter * 0.012, 0.28);
                    charCounter += 1;
                    return (
                      <KineticChar
                        key={`${lineIdx}-${wIdx}-${cIdx}`}
                        char={char}
                        gradient={line.gradient}
                        pointerX={pointerX}
                        pointerY={pointerY}
                        pointerActive={pointerActive}
                        radius={radius}
                        maxOffset={maxOffset}
                        entryDelay={delay}
                        interactive={interactive}
                        shouldReduceMotion={shouldReduceMotion}
                      />
                    );
                  })}
                  {wIdx < words.length - 1 && (
                    <span aria-hidden="true" className="inline-block w-[0.28em]" />
                  )}
                </span>
              );
            })}
          </span>
        );
      })}
    </h1>
  );
}
