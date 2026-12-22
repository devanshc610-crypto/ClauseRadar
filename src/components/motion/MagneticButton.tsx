import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import { Link, type To } from 'react-router-dom';

export interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  strength?: number;
  maxDistance?: number;
  /** Extra attraction radius (px) around the button bounds */
  radius?: number;
  to?: To;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  title?: string;
  target?: string;
  rel?: string;
  'data-cursor-label'?: string;
}

/** Soft-saturation resistance curve so motion feels weighted near maxDistance */
function resist(value: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.tanh(value / limit) * limit;
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.28,
  maxDistance = 11,
  radius = 28,
  to,
  href,
  onClick,
  disabled = false,
  type = 'button',
  ariaLabel,
  title,
  target,
  rel,
  'data-cursor-label': cursorLabel,
}: MagneticButtonProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [hovered, setHovered] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawRotate = useMotionValue(0);
  const rawScale = useMotionValue(1);

  const springConfig = { stiffness: 240, damping: 16, mass: 0.45 };
  const springX = useSpring(rawX, springConfig);
  const springY = useSpring(rawY, springConfig);
  const springRotate = useSpring(rawRotate, { stiffness: 220, damping: 18, mass: 0.4 });
  const springScale = useSpring(rawScale, { stiffness: 320, damping: 20, mass: 0.35 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const magneticActive = !disabled && !shouldReduceMotion && canHover;

  useEffect(() => {
    if (!magneticActive) {
      rawX.set(0);
      rawY.set(0);
      rawRotate.set(0);
      rawScale.set(1);
      setHovered(false);
      return;
    }

    let rafId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let engaged = false;

    const reset = () => {
      engaged = false;
      setHovered(false);
      rawX.set(0);
      rawY.set(0);
      rawRotate.set(0);
      rawScale.set(1);
    };

    const updateFromPointer = () => {
      rafId = null;
      const node = outerRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const insideRadius =
        lastX >= rect.left - radius &&
        lastX <= rect.right + radius &&
        lastY >= rect.top - radius &&
        lastY <= rect.bottom + radius;

      if (!insideRadius) {
        if (engaged) reset();
        return;
      }

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = lastX - centerX;
      const dy = lastY - centerY;

      // Smooth falloff from center toward attraction boundary
      const maxX = rect.width / 2 + radius;
      const maxY = rect.height / 2 + radius;
      const normDist = Math.min(1, Math.hypot(dx / maxX, dy / maxY));
      const falloff = 1 - Math.pow(normDist, 2) * 0.45;

      const targetX = resist(dx * strength * falloff, maxDistance);
      const targetY = resist(dy * strength * falloff, maxDistance * 0.85);
      const maxRot = Math.min(1.6, maxDistance * 0.14);
      const targetRotate = resist((dx / Math.max(rect.width, 40)) * 2.2, maxRot);

      const directlyOver =
        lastX >= rect.left && lastX <= rect.right && lastY >= rect.top && lastY <= rect.bottom;

      engaged = true;
      setHovered(directlyOver);
      rawX.set(targetX);
      rawY.set(targetY);
      rawRotate.set(targetRotate);
      rawScale.set(directlyOver ? 1.035 : 1.012);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      lastX = event.clientX;
      lastY = event.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(updateFromPointer);
      }
    };

    const onLeaveWindow = () => reset();

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeaveWindow);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeaveWindow);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [magneticActive, strength, maxDistance, radius, rawX, rawY, rawRotate, rawScale]);

  const innerStyle = magneticActive
    ? { x: springX, y: springY, rotate: springRotate, scale: springScale }
    : undefined;

  const sharedClassName = `inline-flex items-center justify-center focus-visible:outline-none ${
    disabled ? 'opacity-50 cursor-not-allowed' : ''
  } ${className}`;

  const renderControl = () => {
    if (to !== undefined && !disabled) {
      return (
        <Link
          to={to}
          onClick={onClick as (event: MouseEvent<HTMLAnchorElement>) => void}
          aria-label={ariaLabel}
          title={title}
          className={sharedClassName}
        >
          {children}
        </Link>
      );
    }

    if (href !== undefined && !disabled) {
      return (
        <a
          href={href}
          target={target}
          rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
          onClick={onClick as (event: MouseEvent<HTMLAnchorElement>) => void}
          aria-label={ariaLabel}
          title={title}
          className={sharedClassName}
        >
          {children}
        </a>
      );
    }

    return (
      <button
        type={type}
        disabled={disabled}
        onClick={onClick as (event: MouseEvent<HTMLButtonElement>) => void}
        aria-label={ariaLabel}
        title={title}
        className={sharedClassName}
      >
        {children}
      </button>
    );
  };

  return (
    <div ref={outerRef} className="inline-flex" data-cursor-label={cursorLabel}>
      <motion.div
        style={innerStyle}
        data-hovered={hovered || undefined}
        whileTap={disabled || shouldReduceMotion ? undefined : { scale: 0.96, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 460, damping: 22 }}
        className="inline-flex will-change-transform"
      >
        {renderControl()}
      </motion.div>
    </div>
  );
}
