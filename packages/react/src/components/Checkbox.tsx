import { Checkbox as RadixCheckbox } from 'radix-ui';
import { motion } from 'motion/react';
import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { DrawCheck } from './AnimatedIcon';

/*
 * Figma: Design System › checkbox (partner 33:3524, 4537:221239).
 * Improvements: drawn check animation, indeterminate state, 24px+ hit area, focus ring, label wiring.
 */
export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<typeof RadixCheckbox.Root>, 'children'> {
  label?: ReactNode;
  description?: ReactNode;
}

export const Checkbox = forwardRef<HTMLButtonElement, CheckboxProps>(function Checkbox({ label, description, className, id, ...props }, ref) {
  const autoId = useId();
  const checkboxId = id ?? autoId;
  const fast = useMizTransition(transitions.fast);
  const box = (
    <RadixCheckbox.Root
      ref={ref}
      id={checkboxId}
      className={cn(
        'peer relative inline-flex size-[18px] shrink-0 items-center justify-center rounded-sm border-[1.5px] border-border-default bg-bg-canvas shadow-xs',
        'transition-colors duration-[var(--miz-duration-fast)] focus-ring',
        // Invisible 32px hit area for touch.
        'before:absolute before:-inset-2 before:content-[""]',
        'data-[state=checked]:border-action-primary data-[state=checked]:bg-action-primary data-[state=indeterminate]:border-action-primary data-[state=indeterminate]:bg-action-primary',
        'hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {/* Indicator mounts on every check, so the tick re-draws each time. */}
      <RadixCheckbox.Indicator className="text-text-inverse">
        {props.checked === 'indeterminate' ? (
          <motion.span className="block h-0.5 w-2.5 rounded-full bg-current" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={fast} />
        ) : (
          <DrawCheck size={14} strokeWidth={2.6} />
        )}
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  );
  if (!label) return box;
  return (
    <div className="flex items-start gap-2">
      <span className="flex h-6 items-center">{box}</span>
      <label htmlFor={checkboxId} className="flex cursor-pointer flex-col text-md text-text-default peer-disabled:cursor-not-allowed peer-disabled:text-text-disabled">
        {label}
        {description && <span className="text-sm text-text-muted">{description}</span>}
      </label>
    </div>
  );
});
