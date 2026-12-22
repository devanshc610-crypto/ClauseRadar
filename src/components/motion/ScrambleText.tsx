import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface ScrambleTextProps {
  text: string;
  className?: string;
  /** Duration of scramble animation in ms */
  duration?: number;
}

const GLYPHS = '01#@$%&*+=?/<>~^';

/**
 * Cyberpunk text-decipher hover effect: smoothly resolves random glyphs back into
 * the original readable text on pointer hover (zero jitter when idle or reduced-motion).
 */
export function ScrambleText({ text, className = '', duration = 380 }: ScrambleTextProps) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const trigger = () => {
    if (shouldReduceMotion) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const revealedCount = Math.floor(progress * text.length);

      let next = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === ' ' || ch === '·' || ch === '—' || ch === '-') {
          next += ch;
        } else if (i < revealedCount) {
          next += ch;
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(next);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <span onMouseEnter={trigger} className={className} aria-label={text}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}
