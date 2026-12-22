import { useRef, useState, useEffect, type ReactNode, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

export interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  glareOpacity?: number;
  perspective?: number;
  disabled?: boolean;
}

export function TiltCard({
  children,
  className = '',
  maxTilt = 7,
  glareOpacity = 0.16,
  perspective = 950,
  disabled = false,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [glare, setGlare] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 220, damping: 20, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 220, damping: 20, mass: 0.5 });

  const interactive = !disabled && !shouldReduceMotion && canHover;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * maxTilt * 2);
    rawRotateX.set((0.5 - py) * maxTilt * 2);
    setGlare({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    setGlare((prev) => ({ ...prev, active: false }));
  };

  return (
    <div style={{ perspective: `${perspective}px` }} className="h-full">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          interactive
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        className={`relative h-full overflow-hidden rounded-2xl ${className}`}
      >
        {children}

        {/* Specular mouse-responsive sheen */}
        {interactive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
            style={{
              opacity: glare.active ? 1 : 0,
              background: `radial-gradient(420px circle at ${glare.x}% ${glare.y}%, rgba(192, 132, 252, ${glareOpacity}), rgba(255, 46, 76, ${glareOpacity * 0.45}) 38%, transparent 70%)`,
            }}
          />
        )}

        {/* Subtle glare border highlight */}
        {interactive && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300"
            style={{
              opacity: glare.active ? 0.9 : 0,
              boxShadow: 'inset 0 0 0 1px rgba(255, 82, 107, 0.35)',
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
