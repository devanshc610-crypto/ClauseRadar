import { useReducedMotion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

export type RadarVariant = 'default' | 'crimson' | 'violet' | 'safe';
export type RadarIntensity = 'subtle' | 'normal' | 'intense';

export interface AnimatedRadarProps {
  size?: number;
  variant?: RadarVariant;
  intensity?: RadarIntensity;
  showBlips?: boolean;
  className?: string;
  ariaLabel?: string;
}

interface VariantPalette {
  primary: string;
  secondary: string;
  glow: string;
}

const DARK_VARIANT_COLORS: Record<RadarVariant, VariantPalette> = {
  default: {
    primary: '#ff2e4c',
    secondary: '#9d4edd',
    glow: 'rgba(255, 46, 76, 0.4)',
  },
  crimson: {
    primary: '#ff3b5c',
    secondary: '#7a163a',
    glow: 'rgba(255, 59, 92, 0.5)',
  },
  violet: {
    primary: '#c084fc',
    secondary: '#7b2cbf',
    glow: 'rgba(192, 132, 252, 0.45)',
  },
  safe: {
    primary: '#34e5a6',
    secondary: '#9d4edd',
    glow: 'rgba(52, 229, 166, 0.38)',
  },
};

const LIGHT_VARIANT_COLORS: Record<RadarVariant, VariantPalette> = {
  default: {
    primary: '#e11d48',
    secondary: '#6d28d9',
    glow: 'rgba(225, 29, 72, 0.24)',
  },
  crimson: {
    primary: '#be123c',
    secondary: '#9f1239',
    glow: 'rgba(190, 18, 60, 0.26)',
  },
  violet: {
    primary: '#7c3aed',
    secondary: '#5b21b6',
    glow: 'rgba(124, 58, 237, 0.24)',
  },
  safe: {
    primary: '#059669',
    secondary: '#6d28d9',
    glow: 'rgba(5, 150, 105, 0.22)',
  },
};

const INTENSITY_SPEED: Record<RadarIntensity, string> = {
  subtle: '6s',
  normal: '3.8s',
  intense: '2.1s',
};

const INTENSITY_OPACITY: Record<RadarIntensity, number> = {
  subtle: 0.45,
  normal: 0.72,
  intense: 0.95,
};

export function AnimatedRadar({
  size = 180,
  variant = 'default',
  intensity = 'normal',
  showBlips = true,
  className = '',
  ariaLabel = 'Animated privacy scanning radar',
}: AnimatedRadarProps) {
  const shouldReduceMotion = useReducedMotion();
  const { theme, paletteMeta } = useTheme();
  const isLight = theme === 'light';
  const basePalette = (isLight ? LIGHT_VARIANT_COLORS : DARK_VARIANT_COLORS)[variant];
  const activeSwatches = isLight ? paletteMeta.lightSwatches : paletteMeta.darkSwatches;
  const activeRgbB = isLight ? paletteMeta.lightCanvas.cursorLink : paletteMeta.darkCanvas.ripple;
  const palette: VariantPalette =
    variant === 'default'
      ? {
          primary: activeSwatches[1],
          secondary: activeSwatches[0],
          glow: `rgba(${activeRgbB}, ${isLight ? 0.25 : 0.45})`,
        }
      : basePalette;
  const sweepDuration = INTENSITY_SPEED[intensity];
  const alpha = INTENSITY_OPACITY[intensity];

  const amberBlip = isLight ? '#d97706' : '#ffb020';
  const safeBlip = isLight ? '#059669' : '#34e5a6';

  return (
    <div
      role="img"
      aria-label={ariaLabel}
      className={`relative inline-flex items-center justify-center rounded-full select-none shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Ambient outer halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-full blur-2xl"
        style={{
          background: `radial-gradient(circle, ${palette.glow}, transparent 70%)`,
          opacity: alpha * (isLight ? 0.48 : 0.68),
        }}
      />

      {/* Base disc */}
      <div
        aria-hidden="true"
        className="relative h-full w-full overflow-hidden rounded-full border transition-colors duration-300"
        style={
          isLight
            ? {
                borderColor: `${palette.secondary}4d`,
                background:
                  'radial-gradient(circle at 42% 38%, rgba(255, 255, 255, 0.98) 0%, rgba(242, 234, 250, 0.96) 62%, rgba(229, 217, 245, 0.94) 100%)',
                boxShadow: `inset 0 0 24px rgba(109, 40, 217, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 16px 38px -18px ${palette.glow}`,
              }
            : {
                borderColor: `${palette.secondary}70`,
                background:
                  'radial-gradient(circle at center, rgba(38, 12, 56, 0.78) 0%, rgba(12, 4, 20, 0.94) 58%, rgba(4, 2, 8, 0.98) 100%)',
                boxShadow: `inset 0 0 36px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.06), 0 0 42px -12px ${palette.glow}`,
              }
        }
      >
        {/* Expanding sonar pulse rings (larger instrument radars only) */}
        {showBlips && size >= 140 && !shouldReduceMotion && (
          <>
            <span
              className="pointer-events-none absolute inset-0 rounded-full border"
              style={{
                borderColor: `${palette.primary}${isLight ? '55' : '66'}`,
                animation: 'radarRipple 3.8s cubic-bezier(0.22, 1, 0.36, 1) infinite',
              }}
            />
            <span
              className="pointer-events-none absolute inset-0 rounded-full border"
              style={{
                borderColor: `${palette.secondary}${isLight ? '44' : '55'}`,
                animation: 'radarRipple 3.8s cubic-bezier(0.22, 1, 0.36, 1) 1.9s infinite',
              }}
            />
          </>
        )}

        {/* Rotating conic sweep + crisp leading-edge laser beam */}
        <div
          className="absolute inset-0 rounded-full will-change-transform"
          style={{
            background: isLight
              ? `conic-gradient(from 0deg, transparent 0deg, transparent 262deg, ${palette.secondary}20 318deg, ${palette.primary}70 356deg, rgba(255,255,255,0.85) 359deg, transparent 360deg)`
              : `conic-gradient(from 0deg, transparent 0deg, transparent 262deg, ${palette.secondary}38 318deg, ${palette.primary}cc 356deg, rgba(255,255,255,0.8) 359deg, transparent 360deg)`,
            opacity: alpha,
            animation: shouldReduceMotion ? 'none' : `radarSpin ${sweepDuration} linear infinite`,
          }}
        />

        {/* SVG concentric rings, calibrated ticks, crosshairs & blips */}
        <svg viewBox="0 0 100 100" className="relative z-10 h-full w-full">
          <circle cx="50" cy="50" r="48" fill="none" stroke={palette.secondary} strokeOpacity={isLight ? 0.36 : 0.32} strokeWidth="0.6" />
          <circle cx="50" cy="50" r="35" fill="none" stroke={palette.secondary} strokeOpacity={isLight ? 0.28 : 0.24} strokeWidth="0.6" strokeDasharray="2 2.2" />
          <circle cx="50" cy="50" r="22" fill="none" stroke={palette.secondary} strokeOpacity={isLight ? 0.24 : 0.22} strokeWidth="0.6" />
          <circle cx="50" cy="50" r="10" fill="none" stroke={palette.primary} strokeOpacity={isLight ? 0.42 : 0.38} strokeWidth="0.65" />

          <line x1="50" y1="2" x2="50" y2="98" stroke={palette.secondary} strokeOpacity={isLight ? 0.2 : 0.16} strokeWidth="0.5" />
          <line x1="2" y1="50" x2="98" y2="50" stroke={palette.secondary} strokeOpacity={isLight ? 0.2 : 0.16} strokeWidth="0.5" />

          {size >= 140 && (
            <>
              {[15, 28, 72, 85].map((pos) => (
                <g key={pos} stroke={palette.secondary} strokeOpacity={isLight ? 0.4 : 0.35} strokeWidth="0.55">
                  <line x1="48.6" y1={pos} x2="51.4" y2={pos} />
                  <line x1={pos} y1="48.6" x2={pos} y2="51.4" />
                </g>
              ))}
              <line x1="16" y1="16" x2="84" y2="84" stroke={palette.secondary} strokeOpacity={isLight ? 0.12 : 0.09} strokeWidth="0.45" strokeDasharray="1.5 3" />
              <line x1="84" y1="16" x2="16" y2="84" stroke={palette.secondary} strokeOpacity={isLight ? 0.12 : 0.09} strokeWidth="0.45" strokeDasharray="1.5 3" />
            </>
          )}

          {showBlips && size >= 64 && (
            <>
              {size >= 140 && (
                <circle
                  cx="66"
                  cy="34"
                  r="5.6"
                  fill="none"
                  stroke={palette.primary}
                  strokeOpacity={isLight ? 0.58 : 0.55}
                  strokeWidth="0.55"
                  strokeDasharray="2 1.8"
                  style={{
                    transformOrigin: '66px 34px',
                    animation: shouldReduceMotion ? 'none' : 'radarLockPulse 2.4s ease-in-out infinite',
                  }}
                />
              )}
              <circle
                cx="66"
                cy="34"
                r="2.4"
                fill={palette.primary}
                style={{
                  transformOrigin: '66px 34px',
                  animation: shouldReduceMotion ? 'none' : 'radarPing 2.2s ease-in-out infinite',
                }}
              />
              <circle
                cx="31"
                cy="42"
                r="1.9"
                fill={amberBlip}
                style={{
                  transformOrigin: '31px 42px',
                  animation: shouldReduceMotion ? 'none' : 'radarPing 2.6s ease-in-out 0.6s infinite',
                }}
              />
              <circle
                cx="58"
                cy="69"
                r="2.1"
                fill={safeBlip}
                style={{
                  transformOrigin: '58px 69px',
                  animation: shouldReduceMotion ? 'none' : 'radarPing 3s ease-in-out 1.1s infinite',
                }}
              />
            </>
          )}

          {/* Core emitter dot */}
          <circle cx="50" cy="50" r="2.8" fill={palette.primary} />
          <circle cx="50" cy="50" r="5.5" fill={palette.primary} fillOpacity={isLight ? 0.16 : 0.22} />
          <circle cx="50" cy="50" r="1.1" fill="#fff" fillOpacity={isLight ? 0.92 : 0.84} />
        </svg>
      </div>
    </div>
  );
}
