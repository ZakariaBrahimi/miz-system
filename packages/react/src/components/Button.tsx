import { cva, type VariantProps } from 'class-variance-authority';
import { AnimatePresence, motion, type HTMLMotionProps } from 'motion/react';
import { forwardRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { DrawCheck } from './AnimatedIcon';
import { Spinner } from './Spinner';

/*
 * Figma: Design System › Buttons (partner 15:2881, app 30:309).
 * Styles: Rounded (primary / secondary outline / destructive / success) and Link.
 * Improvements: hover darkens (primary-700), one disabled style, focus ring,
 * loading keeps the button width instead of collapsing to 46px.
 */
export const buttonVariants = cva(
  [
    'relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none',
    'text-md font-medium transition-[background-color,border-color,color,box-shadow] duration-[var(--miz-duration-fast)] ease-standard',
    'focus-ring disabled:pointer-events-none',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-action-primary text-text-inverse hover:bg-action-primary-hover active:bg-action-primary-pressed disabled:bg-action-disabled-bg disabled:text-action-disabled-text',
        secondary:
          'border border-border-default bg-bg-canvas text-text-default hover:border-gray-100 hover:bg-gray-50 hover:shadow-xs disabled:border-transparent disabled:bg-action-disabled-bg disabled:text-action-disabled-text',
        destructive:
          'bg-action-destructive text-text-inverse hover:bg-action-destructive-hover disabled:bg-action-disabled-bg disabled:text-action-disabled-text',
        'destructive-outline':
          'border border-border-error bg-error-50 text-text-error hover:bg-error-100 disabled:border-transparent disabled:bg-action-disabled-bg disabled:text-action-disabled-text',
        success: 'bg-action-success text-text-inverse hover:brightness-95 disabled:bg-action-disabled-bg disabled:text-action-disabled-text',
        'success-outline': 'border border-border-success bg-bg-canvas text-success-700 hover:bg-success-50',
        link: 'h-auto px-0 text-text-default underline-offset-4 hover:underline disabled:text-action-disabled-text',
        'link-destructive': 'h-auto px-0 text-text-error underline-offset-4 hover:underline disabled:text-action-disabled-text',
      },
      size: {
        sm: 'h-[var(--miz-control-height-sm)] rounded-md px-3 text-sm',
        md: 'h-[var(--miz-control-height-md)] rounded-md px-3 py-2',
        lg: 'h-[var(--miz-control-height-lg)] rounded-lg px-4',
        icon: 'size-[var(--miz-control-height-md)] rounded-md p-0',
      },
      fullWidth: { true: 'w-full' },
    },
    compoundVariants: [
      { variant: ['link', 'link-destructive'], size: ['sm', 'md', 'lg'], class: 'h-auto px-0 py-0' },
    ],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

type MotionButtonProps = Omit<HTMLMotionProps<'button'>, 'children'>;

export interface ButtonProps extends MotionButtonProps, VariantProps<typeof buttonVariants> {
  children?: ReactNode;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Shows a spinner in place of the label. The button keeps its width and is disabled. */
  loading?: boolean;
  /** Morphs the label into a drawn check mark (e.g. after a successful save). */
  success?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, fullWidth, leadingIcon, trailingIcon, loading = false, success = false, disabled, children, type = 'button', ...props },
  ref,
) {
  const press = useMizTransition(transitions.snappy);
  const swap = useMizTransition(transitions.fast);
  const isLink = variant === 'link' || variant === 'link-destructive';
  const state = loading ? 'loading' : success ? 'success' : 'idle';

  return (
    <motion.button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      whileTap={isLink ? undefined : { scale: 0.97 }}
      transition={press}
      {...props}
    >
      {/* Label stays in the layout (invisible while loading/success) so the width never jumps. */}
      <span className={cn('inline-flex items-center gap-2', state !== 'idle' && 'invisible')}>
        {leadingIcon && <span className="inline-flex size-4 items-center justify-center [&>svg]:size-4">{leadingIcon}</span>}
        {children}
        {trailingIcon && <span className="inline-flex size-4 items-center justify-center [&>svg]:size-4">{trailingIcon}</span>}
      </span>
      <AnimatePresence initial={false}>
        {state !== 'idle' && (
          <motion.span
            key={state}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={swap}
          >
            {state === 'loading' ? <Spinner label="Loading" /> : <DrawCheck size={18} />}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
});
