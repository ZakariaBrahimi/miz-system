import { motion as motionTokens } from '@miz/tokens';
import { useReducedMotion, type Transition } from 'motion/react';

/** Motion tokens in the units the Motion library expects (seconds, bezier arrays, springs). */
export const duration = motionTokens.duration;
export const ease = motionTokens.ease;
export const spring = motionTokens.spring;

export const transitions = {
  fast: { duration: duration.fast, ease: ease.standard },
  base: { duration: duration.base, ease: ease.standard },
  slow: { duration: duration.slow, ease: ease.decelerate },
  snappy: spring.snappy,
  gentle: spring.gentle,
  bouncy: spring.bouncy,
} satisfies Record<string, Transition>;

/**
 * Returns `transition` unless the user asked the OS for reduced motion,
 * in which case everything becomes an instant (or near-instant opacity) change.
 */
export function useMizTransition(transition: Transition): Transition {
  const reduce = useReducedMotion();
  return reduce ? { duration: 0 } : transition;
}

/** Shared enter/exit variants. */
export const variants = {
  fade: { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } },
  pop: { initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.96 } },
  slideDown: { initial: { opacity: 0, y: -4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 } },
  slideUp: { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } },
} as const;

/** Small horizontal shake used for validation errors. */
export const shake = { x: [0, -4, 4, -3, 3, 0], transition: { duration: 0.32 } };
