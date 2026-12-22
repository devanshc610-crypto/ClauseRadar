import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

export interface TextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  mode?: 'words' | 'lines';
  delay?: number;
  stagger?: number;
  className?: string;
  once?: boolean;
}

export function TextReveal({
  text,
  as = 'span',
  mode = 'words',
  delay = 0,
  stagger = 0.045,
  className = '',
  once = true,
}: TextRevealProps) {
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once, amount: 'some' });
  const Tag = as;

  const segments =
    mode === 'lines' ? text.split('\n') : text.split(/\s+/).filter(Boolean);

  if (shouldReduceMotion) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      className={className}
    >
      {segments.map((segment, index) => (
        <span
          key={`${segment}-${index}`}
          className={
            mode === 'lines'
              ? 'block overflow-hidden'
              : 'inline-block overflow-hidden align-top mr-[0.26em] last:mr-0'
          }
        >
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: '105%', opacity: 0 }}
            animate={isInView ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
            transition={{
              duration: 0.58,
              delay: delay + index * stagger,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {segment}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
