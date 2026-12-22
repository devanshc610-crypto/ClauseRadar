import type { ReactNode } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

export interface VelocitySkewProps {
  children: ReactNode;
  className?: string;
  /** Maximum skew angle in degrees during fast scroll. */
  maxSkew?: number;
}

/**
 * Applies a subtle vertical scroll-velocity tilt/skew that springs back to 0°
 * the moment scrolling slows or stops.
 */
export function VelocitySkew({
  children,
  className = '',
  maxSkew = 2.6,
}: VelocitySkewProps) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const rawSkew = useTransform(scrollVelocity, [-1600, 1600], [-maxSkew, maxSkew]);
  const skewX = useSpring(rawSkew, { stiffness: 180, damping: 24, mass: 0.4 });

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div style={{ skewX }} className={`will-change-transform ${className}`}>
      {children}
    </motion.div>
  );
}
