import { useEffect, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

export interface FloatingElementProps {
  children: ReactNode;
  parallax?: number;
  floatY?: number;
  floatX?: number;
  tilt?: number;
  duration?: number;
  delay?: number;
  className?: string;
}

export function FloatingElement({
  children,
  parallax = 14,
  floatY = 8,
  floatX = 2.5,
  tilt = 4,
  duration = 5.5,
  delay = 0,
  className = '',
}: FloatingElementProps) {
  const shouldReduceMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotX = useMotionValue(0);
  const rawRotY = useMotionValue(0);

  const springCfg = { stiffness: 110, damping: 20, mass: 0.65 };
  const smoothX = useSpring(rawX, springCfg);
  const smoothY = useSpring(rawY, springCfg);
  const smoothRotX = useSpring(rawRotX, { stiffness: 100, damping: 22, mass: 0.7 });
  const smoothRotY = useSpring(rawRotY, { stiffness: 100, damping: 22, mass: 0.7 });

  useEffect(() => {
    if (shouldReduceMotion || (parallax === 0 && tilt === 0) || typeof window === 'undefined') {
      return;
    }
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFinePointer) return;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      rawX.set(nx * parallax);
      rawY.set(ny * parallax);
      rawRotY.set(nx * tilt * (parallax >= 0 ? 1 : -1));
      rawRotX.set(-ny * tilt * (parallax >= 0 ? 1 : -1));
    };

    const handleLeave = () => {
      rawX.set(0);
      rawY.set(0);
      rawRotX.set(0);
      rawRotY.set(0);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [shouldReduceMotion, parallax, tilt, rawX, rawY, rawRotX, rawRotY]);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      style={{
        x: smoothX,
        y: smoothY,
        rotateX: smoothRotX,
        rotateY: smoothRotY,
        transformPerspective: 800,
      }}
      className={`will-change-transform ${className}`}
    >
      <motion.div
        animate={
          floatY > 0 || floatX > 0
            ? {
                y: [-floatY, floatY, -floatY],
                x: [-floatX, floatX, -floatX],
              }
            : undefined
        }
        transition={{
          y: { duration, delay, repeat: Infinity, ease: 'easeInOut' },
          x: { duration: duration * 1.37, delay: delay * 0.7, repeat: Infinity, ease: 'easeInOut' },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
