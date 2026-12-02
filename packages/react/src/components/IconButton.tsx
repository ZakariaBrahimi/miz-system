import { motion, type HTMLMotionProps } from 'motion/react';
import { forwardRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { Tooltip } from './Tooltip';

/*
 * Figma: table row actions (refresh / edit / delete, 32px bordered squares).
 * Improvements: every icon-only button has a tooltip + aria-label (Figma's were unlabeled,
 * and the greyed refresh was ambiguous), press feedback, destructive tone.
 */
export interface IconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Required: used for the tooltip and the accessible name. */
  label: string;
  icon: ReactNode;
  tone?: 'default' | 'destructive' | 'brand';
  size?: 'sm' | 'md';
  /** Hide the tooltip (aria-label is still set). */
  noTooltip?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, tone = 'default', size = 'sm', noTooltip, className, ...props },
  ref,
) {
  const press = useMizTransition(transitions.snappy);
  const button = (
    <motion.button
      ref={ref}
      type="button"
      aria-label={label}
      whileTap={{ scale: 0.92 }}
      transition={press}
      className={cn(
        'focus-ring inline-flex shrink-0 items-center justify-center rounded-md border border-border-default bg-bg-canvas transition-colors duration-[var(--miz-duration-fast)]',
        'disabled:cursor-not-allowed disabled:opacity-40 [&>svg]:size-4',
        size === 'sm' ? 'size-8' : 'size-10',
        tone === 'default' && 'text-text-default hover:bg-bg-subtle',
        tone === 'destructive' && 'text-error-500 hover:border-error-100 hover:bg-error-50',
        tone === 'brand' && 'text-primary-600 hover:bg-primary-50',
        className,
      )}
      {...props}
    >
      {icon}
    </motion.button>
  );
  return noTooltip ? button : <Tooltip content={label}>{button}</Tooltip>;
});
