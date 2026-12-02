import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { motion, useReducedMotion } from 'motion/react';
import { cn } from '../lib/cn';

/**
 * Animated success mark (circle scales in, check draws). Built with Motion so it ships without
 * asset files; swap for a designer Lottie via <LottieAnimation> when one exists.
 */
export function SuccessCheck({ size = 72, tone = 'success', className }: { size?: number; tone?: 'success' | 'error'; className?: string }) {
  const reduce = useReducedMotion();
  const color = tone === 'success' ? 'text-success-500 bg-success-50' : 'text-error-500 bg-error-50';
  const path = tone === 'success' ? 'M7 12.5l3.5 3.5L17 9' : 'M8 8l8 8M16 8l-8 8';
  return (
    <motion.div
      role="img"
      aria-label={tone === 'success' ? 'Success' : 'Failed'}
      className={cn('inline-flex items-center justify-center rounded-full', color, className)}
      style={{ width: size, height: size }}
      initial={reduce ? false : { scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.55} height={size * 0.55} fill="none">
        <motion.path
          d={path}
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.15, duration: 0.35, ease: [0.2, 0, 0, 1] }}
        />
      </svg>
    </motion.div>
  );
}

/** Plays a .lottie / .json animation; shows the first frame only when reduced motion is on. */
export function LottieAnimation({ src, loop = false, size = 120, className, label }: { src: string; loop?: boolean; size?: number; className?: string; label?: string }) {
  const reduce = useReducedMotion();
  return (
    <div role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={className} style={{ width: size, height: size }}>
      <DotLottieReact src={src} loop={loop && !reduce} autoplay={!reduce} />
    </div>
  );
}
