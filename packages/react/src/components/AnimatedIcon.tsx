import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { useMizTransition } from '../motion';

export type IconAnimation = 'spin' | 'shake' | 'pop' | 'bounce' | 'pulse' | 'none';

const presets: Record<Exclude<IconAnimation, 'none'>, { animate: TargetAndTransition; duration: number; repeat?: number }> = {
  spin: { animate: { rotate: 360 }, duration: 0.6 },
  shake: { animate: { rotate: [0, -14, 12, -8, 6, 0] }, duration: 0.6 },
  pop: { animate: { scale: [1, 1.25, 1] }, duration: 0.32 },
  bounce: { animate: { y: [0, -3, 0] }, duration: 0.4 },
  pulse: { animate: { scale: [1, 1.08, 1], opacity: [1, 0.75, 1] }, duration: 1.2, repeat: Infinity },
};

export interface AnimatedIconProps {
  children: ReactNode;
  /** Which preset to play. */
  animation?: IconAnimation;
  /**
   * Change this value to replay the animation (e.g. a notification count, a "refreshed at" timestamp).
   * When omitted, the animation plays on hover instead.
   */
  trigger?: unknown;
  className?: string;
}

/**
 * Wraps any Iconsax icon and animates it with a named preset.
 * Plays when `trigger` changes, or on hover if no trigger is given. Respects reduced motion.
 */
export function AnimatedIcon({ children, animation = 'pop', trigger, className }: AnimatedIconProps) {
  const preset = animation === 'none' ? null : presets[animation];
  const transition = useMizTransition({ duration: preset?.duration ?? 0, ease: 'easeInOut', repeat: preset?.repeat });
  const hoverMode = trigger === undefined;
  const controls = useAnimationControls();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!hoverMode && preset) void controls.start({ ...preset.animate, transition });
    // Replay only when the trigger value changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);
  return (
    <motion.span
      className={cn('inline-flex origin-center', className)}
      animate={controls}
      whileHover={hoverMode && preset ? { ...preset.animate, transition } : undefined}
      aria-hidden
    >
      {children}
    </motion.span>
  );
}

/** A check mark that draws itself in (used by Checkbox, Button success, Toast). */
export function DrawCheck({ size = 16, strokeWidth = 2, className }: { size?: number; strokeWidth?: number; className?: string }) {
  const transition = useMizTransition({ duration: 0.28, ease: [0.2, 0, 0, 1] });
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <motion.path
        d="M5 12.5l4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={transition}
      />
    </svg>
  );
}
