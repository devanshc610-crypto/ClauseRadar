import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useTheme, type Theme } from '../../context/ThemeContext';

export interface ParticleFieldProps {
  density?: number;
  className?: string;
}

type ParticleLayer = 0 | 1 | 2;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  layer: ParticleLayer;
  radius: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  colorIndex: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  isClick: boolean;
  color: string;
}

interface AmbientWave {
  xRatio: number;
  yRatio: number;
  phase: number;
  period: number;
  maxRadius: number;
}

interface ThemePalette {
  dots: string[];
  linkStroke: (alpha: number) => string;
  cursorLinkStroke: (alpha: number) => string;
  cursorHalo: [string, string];
  clickRipple: string;
  ambientWave: string;
  orbGlowAlpha: number;
}

const DARK_PALETTE: ThemePalette = {
  dots: [
    '255, 46, 76', // hot red
    '225, 29, 116', // magenta
    '168, 85, 247', // electric violet
    '192, 132, 252', // soft lavender
    '255, 112, 138', // luminous rose
  ],
  linkStroke: (a) => `rgba(192, 132, 252, ${a.toFixed(3)})`,
  cursorLinkStroke: (a) => `rgba(255, 58, 92, ${a.toFixed(3)})`,
  cursorHalo: ['rgba(255, 46, 76, 0.22)', 'rgba(168, 85, 247, 0.08)'],
  clickRipple: '255, 46, 76',
  ambientWave: '168, 85, 247',
  orbGlowAlpha: 0.34,
};

const LIGHT_PALETTE: ThemePalette = {
  dots: [
    '109, 40, 217', // crisp plum violet
    '159, 18, 57', // royal burgundy
    '225, 29, 72', // rose crimson
    '124, 58, 237', // bright violet
    '190, 24, 93', // berry magenta
  ],
  linkStroke: (a) => `rgba(109, 40, 217, ${a.toFixed(3)})`,
  cursorLinkStroke: (a) => `rgba(225, 29, 72, ${a.toFixed(3)})`,
  cursorHalo: ['rgba(225, 29, 72, 0.12)', 'rgba(109, 40, 217, 0.05)'],
  clickRipple: '190, 24, 93',
  ambientWave: '109, 40, 217',
  orbGlowAlpha: 0.16,
};

export function ParticleField({ density = 82, className = '' }: ParticleFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const themeRef = useRef<Theme>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isFinePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let paused = document.hidden;
    let time = 0;

    const pointer = {
      x: width / 2,
      y: height / 2,
      active: false,
      normX: 0,
      normY: 0,
      smoothNormX: 0,
      smoothNormY: 0,
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const isMobile = width < 768;
    const targetCount = isMobile
      ? Math.min(Math.max(Math.round((width / 390) * 28), 22), 36)
      : Math.min(Math.max(Math.round((width / 1440) * density), 58), 90);

    const makeParticle = (): Particle => {
      const roll = Math.random();
      const layer: ParticleLayer = roll < 0.42 ? 0 : roll < 0.86 ? 1 : 2;
      const speedScale = layer === 0 ? 0.14 : layer === 1 ? 0.34 : 0.48;
      const radius =
        layer === 0
          ? Math.random() * 1.15 + 0.5
          : layer === 1
            ? Math.random() * 1.65 + 1.1
            : Math.random() * 2.8 + 2.2;
      const alpha =
        layer === 0
          ? Math.random() * 0.34 + 0.14
          : layer === 1
            ? Math.random() * 0.42 + 0.3
            : Math.random() * 0.38 + 0.28;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speedScale,
        vy: (Math.random() - 0.5) * speedScale - (layer === 0 ? 0.03 : 0.02),
        layer,
        radius,
        alpha,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: Math.random() * 0.028 + 0.012,
        colorIndex: Math.floor(Math.random() * 5),
      };
    };

    const particles: Particle[] = Array.from({ length: targetCount }, makeParticle);
    const ripples: Ripple[] = [];
    const ambientWaves: AmbientWave[] = [
      { xRatio: 0.78, yRatio: 0.28, phase: 0, period: 7.5, maxRadius: Math.max(width, height) * 0.34 },
      { xRatio: 0.16, yRatio: 0.76, phase: 3.7, period: 9.2, maxRadius: Math.max(width, height) * 0.28 },
    ];

    const linkDist = isMobile ? 96 : 138;
    const linkDistSq = linkDist * linkDist;
    const cursorLinkDist = 178;
    const cursorLinkDistSq = cursorLinkDist * cursorLinkDist;
    const parallaxStrength: Record<ParticleLayer, number> = { 0: 8, 1: 20, 2: 36 };

    const renderFrame = (staticOnly: boolean) => {
      const activeTheme = themeRef.current;
      const isLight = activeTheme === 'light';
      const palette = isLight ? LIGHT_PALETTE : DARK_PALETTE;

      ctx.clearRect(0, 0, width, height);

      if (!staticOnly) {
        time += 0.016;
        pointer.smoothNormX += (pointer.normX - pointer.smoothNormX) * 0.05;
        pointer.smoothNormY += (pointer.normY - pointer.smoothNormY) * 0.05;
      }

      // 1. Subtle ambient drifting radar sonar rings
      if (!staticOnly) {
        for (const wave of ambientWaves) {
          const progress = ((time + wave.phase) % wave.period) / wave.period;
          const ease = 1 - Math.pow(1 - progress, 2.2);
          const r = 24 + ease * wave.maxRadius;
          const alpha = (1 - progress) * (isLight ? 0.075 : 0.095);
          const cx = wave.xRatio * width + pointer.smoothNormX * 12;
          const cy = wave.yRatio * height + pointer.smoothNormY * 12;

          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${palette.ambientWave}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = isLight ? 1 : 1.1;
          ctx.stroke();
        }
      }

      // 2. Click shockwave / sonar ripple bursts
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += (rip.maxRadius - rip.radius) * 0.075 + 2.4;
        rip.alpha *= 0.94;

        if (rip.alpha < 0.012 || rip.radius >= rip.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        // Primary outer ring
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rip.color}, ${rip.alpha.toFixed(3)})`;
        ctx.lineWidth = rip.isClick ? 1.8 : 1.1;
        ctx.stroke();

        // Trailing inner echo ring
        if (rip.isClick && rip.radius > 22) {
          ctx.beginPath();
          ctx.arc(rip.x, rip.y, rip.radius * 0.64, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(168, 85, 247, ${(rip.alpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // 3. Update particles & compute parallax-rendered screen coordinates
      const renderX = new Float32Array(particles.length);
      const renderY = new Float32Array(particles.length);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (!staticOnly) {
          p.twinklePhase += p.twinkleSpeed;

          // Subtle pointer swirl / magnetic tug on mid & near nodes (desktop only)
          if (isFinePointer && pointer.active && p.layer > 0) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 900 && distSq < 26000) {
              const dist = Math.sqrt(distSq);
              const pull = (1 - dist / 161) * 0.018 * p.layer;
              // Gentle orbital swirl mixed with subtle pull
              p.vx += ((dx / dist) * 0.55 + (-dy / dist) * 0.45) * pull;
              p.vy += ((dy / dist) * 0.55 + (dx / dist) * 0.45) * pull;
            } else if (distSq <= 900 && distSq > 1) {
              // Soft core cushion so nodes don't clump on pointer tip
              const dist = Math.sqrt(distSq);
              p.vx -= (dx / dist) * 0.08;
              p.vy -= (dy / dist) * 0.08;
            }
          }

          // Gentle velocity damping back toward natural drift speed
          const maxSpeed = p.layer === 0 ? 0.24 : p.layer === 1 ? 0.58 : 0.78;
          const speed = Math.hypot(p.vx, p.vy);
          if (speed > maxSpeed) {
            p.vx *= 0.965;
            p.vy *= 0.965;
          }

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -24) p.x = width + 24;
          if (p.x > width + 24) p.x = -24;
          if (p.y < -24) p.y = height + 24;
          if (p.y > height + 24) p.y = -24;
        }

        const pScale = parallaxStrength[p.layer];
        renderX[i] = p.x + pointer.smoothNormX * pScale;
        renderY[i] = p.y + pointer.smoothNormY * pScale;
      }

      // 4. Constellation mesh links between mid & near nodes
      const maxLinkAlpha = isLight ? 0.16 : 0.22;
      ctx.lineWidth = isLight ? 0.85 : 0.95;

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        if (a.layer === 0) continue;
        const ax = renderX[i];
        const ay = renderY[i];

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          if (b.layer === 0) continue;

          const dx = ax - renderX[j];
          const dy = ay - renderY[j];
          const distSq = dx * dx + dy * dy;

          if (distSq < linkDistSq) {
            const strength = 1 - Math.sqrt(distSq) / linkDist;
            const alpha = strength * maxLinkAlpha * (a.layer === 2 || b.layer === 2 ? 1.18 : 0.9);
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(renderX[j], renderY[j]);
            ctx.strokeStyle = palette.linkStroke(alpha);
            ctx.stroke();
          }
        }
      }

      // 5. Magnetic cursor tether web (desktop fine pointer only)
      if (!staticOnly && isFinePointer && pointer.active) {
        // Subtle luminous node halo at cursor
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 76);
        halo.addColorStop(0, palette.cursorHalo[0]);
        halo.addColorStop(0.55, palette.cursorHalo[1]);
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 76, 0, Math.PI * 2);
        ctx.fill();

        const maxCursorAlpha = isLight ? 0.34 : 0.44;
        ctx.lineWidth = 1.05;

        for (let i = 0; i < particles.length; i++) {
          if (particles[i].layer === 0) continue;
          const px = renderX[i];
          const py = renderY[i];
          const dx = pointer.x - px;
          const dy = pointer.y - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < cursorLinkDistSq) {
            const strength = 1 - Math.sqrt(distSq) / cursorLinkDist;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = palette.cursorLinkStroke(strength * maxCursorAlpha);
            ctx.stroke();
          }
        }
      }

      // 6. Render particles by depth layer
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const px = renderX[i];
        const py = renderY[i];
        const rgb = palette.dots[p.colorIndex];
        const twinkle =
          p.layer === 0 ? 0.62 + 0.38 * Math.sin(p.twinklePhase) : 0.84 + 0.16 * Math.sin(p.twinklePhase);
        const alpha = p.alpha * twinkle * (isLight ? 0.82 : 1);

        if (p.layer === 2) {
          const glowR = p.radius * 4.4;
          const g = ctx.createRadialGradient(px, py, 0, px, py, glowR);
          g.addColorStop(0, `rgba(${rgb}, ${(alpha * palette.orbGlowAlpha * 2.1).toFixed(3)})`);
          g.addColorStop(0.5, `rgba(${rgb}, ${(alpha * palette.orbGlowAlpha * 0.6).toFixed(3)})`);
          g.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }
    };

    if (shouldReduceMotion) {
      renderFrame(true);
      const onResizeReduced = () => {
        resize();
        renderFrame(true);
      };
      window.addEventListener('resize', onResizeReduced, { passive: true });
      return () => window.removeEventListener('resize', onResizeReduced);
    }

    const loop = () => {
      if (paused) return;
      renderFrame(false);
      rafId = requestAnimationFrame(loop);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.normX = event.clientX / Math.max(width, 1) - 0.5;
      pointer.normY = event.clientY / Math.max(height, 1) - 0.5;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (event: PointerEvent) => {
      const x = event.clientX;
      const y = event.clientY;
      const palette = themeRef.current === 'light' ? LIGHT_PALETTE : DARK_PALETTE;

      // Emit expanding sonar shockwave
      if (ripples.length > 8) ripples.shift();
      ripples.push({
        x,
        y,
        radius: 6,
        maxRadius: isMobile ? 150 : 210,
        alpha: themeRef.current === 'light' ? 0.36 : 0.55,
        isClick: true,
        color: palette.clickRipple,
      });

      // Physically scatter nearby particles outward
      const blastRadius = isMobile ? 140 : 200;
      const blastSq = blastRadius * blastRadius;
      for (const p of particles) {
        const dx = p.x - x;
        const dy = p.y - y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 4 && distSq < blastSq) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / blastRadius) * (p.layer === 0 ? 1.1 : p.layer === 1 ? 2.6 : 3.4);
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
    };

    const handleVisibility = () => {
      paused = document.hidden;
      cancelAnimationFrame(rafId);
      if (!paused) {
        rafId = requestAnimationFrame(loop);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    if (isFinePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeave);
    }
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (isFinePointer) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeave);
      }
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [density, shouldReduceMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 ${
        theme === 'light' ? 'opacity-85' : 'opacity-95'
      } ${className}`}
    />
  );
}
