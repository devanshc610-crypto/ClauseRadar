import type { ReactNode, MouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link, type To } from 'react-router-dom';

export type WobblyButtonVariant = 'primary' | 'secondary' | 'ghost';
export type WobblyButtonSize = 'sm' | 'md' | 'lg';

export interface WobblyButtonProps {
  children: ReactNode;
  variant?: WobblyButtonVariant;
  size?: WobblyButtonSize;
  className?: string;
  to?: To;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  title?: string;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<WobblyButtonVariant, string> = {
  primary:
    'text-white font-semibold border border-[#ff526b]/55 bg-gradient-to-br from-[#ff2e4c] via-[#c81d4e] to-[#7b2cbf] shadow-[0_12px_34px_-12px_rgba(255,46,76,0.72),inset_0_1px_0_rgba(255,255,255,0.22)] hover:shadow-[0_16px_42px_-10px_rgba(255,46,76,0.88),0_0_26px_rgba(157,78,221,0.38),inset_0_1px_0_rgba(255,255,255,0.3)]',
  secondary:
    'text-[#f4eff8] font-medium border border-[#c084fc]/30 bg-[#1a0b24]/80 hover:border-[#ff526b]/55 hover:bg-[#2d1240]/85 shadow-[0_10px_28px_-14px_rgba(157,78,221,0.5),inset_0_1px_0_rgba(255,255,255,0.08)]',
  ghost:
    'text-[#a99cb8] font-medium border border-white/10 bg-white/[0.03] hover:text-[#f4eff8] hover:border-[#c084fc]/35 hover:bg-white/[0.07]',
};

const SIZE_CLASSES: Record<WobblyButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-7 py-3.5 text-sm sm:text-base rounded-2xl gap-2.5',
};

// Calibrated squash/stretch amplitude per button size so small and large buttons feel equally grounded
const SIZE_PHYSICS: Record<
  WobblyButtonSize,
  { hoverX: number; hoverY: number; tapX: number; tapY: number; tilt: number }
> = {
  sm: { hoverX: 1.032, hoverY: 0.985, tapX: 1.028, tapY: 0.925, tilt: 0.6 },
  md: { hoverX: 1.038, hoverY: 0.982, tapX: 1.036, tapY: 0.915, tilt: 0.7 },
  lg: { hoverX: 1.042, hoverY: 0.98, tapX: 1.04, tapY: 0.91, tilt: 0.55 },
};

export function WobblyButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  to,
  href,
  onClick,
  disabled = false,
  type = 'button',
  ariaLabel,
  title,
  fullWidth = false,
}: WobblyButtonProps) {
  const shouldReduceMotion = useReducedMotion();
  const physics = SIZE_PHYSICS[size];

  const classes = `relative inline-flex items-center justify-center font-heading tracking-tight overflow-hidden select-none transition-all duration-200 cursor-pointer ${
    VARIANT_CLASSES[variant]
  } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${
    disabled ? 'opacity-50 pointer-events-none cursor-not-allowed' : ''
  } ${className}`;

  const motionProps =
    shouldReduceMotion || disabled
      ? {}
      : {
          whileHover: {
            scaleX: [1, physics.hoverX, 0.992, 1.018],
            scaleY: [1, physics.hoverY, 1.022, 1.016],
            rotate: [0, -physics.tilt * 0.6, physics.tilt * 0.85, 0],
            y: -1.5,
            transition: {
              scaleX: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const },
              scaleY: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const },
              rotate: { duration: 0.46, ease: 'easeInOut' as const },
              y: { type: 'spring' as const, stiffness: 420, damping: 18 },
            },
          },
          whileTap: {
            scaleX: physics.tapX,
            scaleY: physics.tapY,
            y: 1,
            rotate: -physics.tilt * 0.45,
            transition: { type: 'spring' as const, stiffness: 640, damping: 20, mass: 0.4 },
          },
          transition: { type: 'spring' as const, stiffness: 320, damping: 16, mass: 0.55 },
        };

  const innerContent = (
    <>
      {variant === 'primary' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  if (to !== undefined && !disabled) {
    return (
      <motion.div className={`inline-flex group ${fullWidth ? 'w-full' : ''}`} {...motionProps}>
        <Link
          to={to}
          onClick={onClick as (event: MouseEvent<HTMLAnchorElement>) => void}
          aria-label={ariaLabel}
          title={title}
          className={classes}
        >
          {innerContent}
        </Link>
      </motion.div>
    );
  }

  if (href !== undefined && !disabled) {
    return (
      <motion.div className={`inline-flex group ${fullWidth ? 'w-full' : ''}`} {...motionProps}>
        <a
          href={href}
          onClick={onClick as (event: MouseEvent<HTMLAnchorElement>) => void}
          aria-label={ariaLabel}
          title={title}
          className={classes}
        >
          {innerContent}
        </a>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick as (event: MouseEvent<HTMLButtonElement>) => void}
      aria-label={ariaLabel}
      title={title}
      className={`group ${classes}`}
      {...motionProps}
    >
      {innerContent}
    </motion.button>
  );
}
