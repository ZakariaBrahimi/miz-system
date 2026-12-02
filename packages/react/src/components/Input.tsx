import { AnimatePresence, motion, useAnimationControls } from 'motion/react';
import { CloseCircle, Eye, EyeSlash, InfoCircle, TickCircle } from '../icons';
import { forwardRef, useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { shake, transitions, useMizTransition } from '../motion';

/*
 * Figma: Design System › Inputs (partner 19:3016, app 42:2914).
 * Icon layouts: none / left / right / both. States: default, active (focus), disabled, error.
 * Improvements: success state, helper text, character counter, clear button, password toggle,
 * error shake + message slide-in, visible focus ring, RTL via logical properties.
 */
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: ReactNode;
  /** Neutral hint shown under the field. Replaced by `error` when present. */
  helperText?: ReactNode;
  /** Error message; turns the field red, shakes once and is announced to screen readers. */
  error?: ReactNode;
  /** Shows a green border and check icon. */
  success?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Adds an × button when the field has a value. */
  clearable?: boolean;
  onClear?: () => void;
  /** Shows "12/40" under the field (needs maxLength). */
  showCount?: boolean;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    helperText,
    error,
    success,
    leadingIcon,
    trailingIcon,
    clearable,
    onClear,
    showCount,
    containerClassName,
    className,
    id,
    type = 'text',
    disabled,
    value,
    defaultValue,
    onChange,
    maxLength,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const [revealed, setRevealed] = useState(false);
  const [innerValue, setInnerValue] = useState(String(defaultValue ?? ''));
  const current = value !== undefined ? String(value) : innerValue;
  const controls = useAnimationControls();
  const hadError = useRef(Boolean(error));
  const fast = useMizTransition(transitions.fast);
  const base = useMizTransition(transitions.base);
  const pop = useMizTransition(transitions.bouncy);

  // Shake once each time the field enters the error state.
  useEffect(() => {
    if (error && !hadError.current) void controls.start(shake);
    hadError.current = Boolean(error);
  }, [error, controls]);

  const isPassword = type === 'password';
  const message = error ?? helperText;
  const iconCls = 'inline-flex shrink-0 text-text-muted [&>svg]:size-4';

  return (
    <div className={cn('flex w-full flex-col gap-2', containerClassName)}>
      {label && (
        <label htmlFor={inputId} className={cn('text-md leading-[18px] font-medium text-text-default', disabled && 'text-text-disabled')}>
          {label}
        </label>
      )}
      <motion.div
        animate={controls}
        className={cn(
          'flex h-[var(--miz-control-input-height)] items-center gap-2 rounded-md border px-3',
          'bg-bg-surface transition-[border-color,background-color,box-shadow] duration-[var(--miz-duration-base)] ease-standard',
          'border-border-default focus-within:border-border-focus focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--miz-semantic-focus-ring)_25%,transparent)]',
          error && 'border-border-error bg-error-50 focus-within:border-border-error focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--miz-color-error-500)_18%,transparent)]',
          success && !error && 'border-border-success',
          disabled && 'border-transparent bg-action-disabled-bg',
        )}
      >
        {leadingIcon && <span className={iconCls}>{leadingIcon}</span>}
        <input
          ref={ref}
          id={inputId}
          type={isPassword && revealed ? 'text' : type}
          disabled={disabled}
          value={current}
          maxLength={maxLength}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={message || showCount ? messageId : undefined}
          onChange={(e) => {
            if (value === undefined) setInnerValue(e.target.value);
            onChange?.(e);
          }}
          className={cn(
            'min-w-0 flex-1 bg-transparent text-md text-text-default outline-none placeholder:text-text-placeholder',
            'disabled:cursor-not-allowed disabled:text-text-disabled disabled:placeholder:text-text-disabled',
            className,
          )}
          {...props}
        />
        <AnimatePresence initial={false}>
          {clearable && current && !disabled && (
            <motion.button
              key="clear"
              type="button"
              aria-label="Clear"
              className={cn(iconCls, 'focus-ring rounded-full hover:text-text-default')}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={fast}
              onClick={() => {
                if (value === undefined) setInnerValue('');
                onClear?.();
              }}
            >
              <CloseCircle />
            </motion.button>
          )}
          {success && !error && (
            <motion.span key="ok" className={cn(iconCls, 'text-success-500')} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={pop}>
              <TickCircle variant="Bold" />
            </motion.span>
          )}
        </AnimatePresence>
        {isPassword ? (
          <button
            type="button"
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            disabled={disabled}
            className={cn(iconCls, 'focus-ring rounded-sm hover:text-text-default')}
            onClick={() => setRevealed((r) => !r)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={String(revealed)} initial={{ opacity: 0, rotate: -20 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 20 }} transition={fast}>
                {revealed ? <Eye /> : <EyeSlash />}
              </motion.span>
            </AnimatePresence>
          </button>
        ) : (
          trailingIcon && <span className={iconCls}>{trailingIcon}</span>
        )}
      </motion.div>
      <AnimatePresence initial={false}>
        {(message || (showCount && maxLength)) && (
          <motion.div
            key="message"
            id={messageId}
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            transition={base}
            className="flex items-start gap-2 overflow-hidden text-sm"
            aria-live={error ? 'polite' : undefined}
          >
            {error && <InfoCircle size={16} className="mt-0.5 shrink-0 text-text-error" />}
            <span className={cn('flex-1', error ? 'text-text-error' : 'text-text-muted')}>{message}</span>
            {showCount && maxLength && (
              <span className="shrink-0 tabular-nums text-text-muted">
                {current.length}/{maxLength}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
