import { motion } from 'motion/react';
import { cn } from '../lib/cn';
import { useMizTransition } from '../motion';

export interface SpinnerProps {
  /** Dot diameter in px. */
  size?: number;
  className?: string;
  /** Accessible label; defaults to "Loading". */
  label?: string;
}

/** Three-dot loader (Figma "Three-Dots" / "Spinner-Dots"). Inherits currentColor. */
export function Spinner({ size = 5, className, label = 'Loading' }: SpinnerProps) {
  const transition = useMizTransition({ duration: 0.9, repeat: Infinity, ease: 'easeInOut' });
  return (
    <span role="status" aria-label={label} className={cn('inline-flex items-center', className)} style={{ gap: size * 0.6 }}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="rounded-full bg-current"
          style={{ width: size, height: size }}
          animate={{ opacity: [0.35, 1, 0.35], y: [0, -size * 0.5, 0] }}
          transition={{ ...transition, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}
