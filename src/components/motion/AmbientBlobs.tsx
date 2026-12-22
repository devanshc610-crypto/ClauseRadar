import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

/**
 * Scroll-velocity-reactive organic morphing mesh blobs sitting behind
 * glassmorphism surfaces. Palette-tinted via CSS custom properties.
 */
export function AmbientBlobs() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { stiffness: 90, damping: 24, mass: 0.5 });

  const blob1Y = useTransform(smoothVelocity, [-1800, 1800], [-65, 65]);
  const blob1Scale = useTransform(smoothVelocity, [-1800, 0, 1800], [1.14, 1, 1.14]);
  const blob2Y = useTransform(smoothVelocity, [-1800, 1800], [80, -80]);
  const blob2Scale = useTransform(smoothVelocity, [-1800, 0, 1800], [1.1, 1, 1.16]);
  const blob3X = useTransform(smoothVelocity, [-1800, 1800], [-58, 58]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        style={shouldReduceMotion ? undefined : { y: blob1Y, scale: blob1Scale }}
        className="absolute inset-0 will-change-transform"
      >
        <div className="ambient-blob ambient-blob-1" />
      </motion.div>

      <motion.div
        style={shouldReduceMotion ? undefined : { y: blob2Y, scale: blob2Scale }}
        className="absolute inset-0 will-change-transform"
      >
        <div className="ambient-blob ambient-blob-2" />
      </motion.div>

      <motion.div
        style={shouldReduceMotion ? undefined : { x: blob3X }}
        className="absolute inset-0 will-change-transform"
      >
        <div className="ambient-blob ambient-blob-3" />
      </motion.div>
    </div>
  );
}
