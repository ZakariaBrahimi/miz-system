import { Select as RadixSelect } from 'radix-ui';
import { motion } from 'motion/react';
import { ArrowDown2, TickCircle } from '../icons';
import { useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: partner "filter by", "sort by", "drop down / status", "Business Type" (hover/active states).
 * Improvements: menu grows from the trigger (150ms), chevron rotates, check on the selected row,
 * full keyboard support (arrows, type-ahead, Esc), active-count badge for filters.
 */
export interface SelectOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
  /** Compact toolbar style (Filter by / Sort by). */
  variant?: 'field' | 'toolbar';
  'aria-label'?: string;
}

export function Select({ options, value, defaultValue, onValueChange, placeholder = 'Select…', label, disabled, className, variant = 'field', ...aria }: SelectProps) {
  const [open, setOpen] = useState(false);
  const pop = useMizTransition(transitions.base);
  const spin = useMizTransition(transitions.snappy);
  const toolbar = variant === 'toolbar';
  const trigger = (
    <RadixSelect.Trigger
      aria-label={aria['aria-label']}
      className={cn(
        'focus-ring group inline-flex items-center justify-between gap-2 rounded-md border border-border-default text-md transition-colors duration-[var(--miz-duration-fast)]',
        'data-[placeholder]:text-text-muted hover:border-border-strong data-[state=open]:border-border-focus disabled:cursor-not-allowed disabled:bg-action-disabled-bg disabled:text-text-disabled',
        toolbar ? 'h-[var(--miz-control-height-md)] min-w-[120px] bg-bg-canvas px-3' : 'h-[var(--miz-control-input-height)] w-full bg-bg-surface px-3',
        className,
      )}
    >
      <RadixSelect.Value placeholder={placeholder} />
      <RadixSelect.Icon asChild>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spin} className="text-text-muted">
          <ArrowDown2 size={16} />
        </motion.span>
      </RadixSelect.Icon>
    </RadixSelect.Trigger>
  );
  return (
    <RadixSelect.Root value={value} defaultValue={defaultValue} onValueChange={onValueChange} disabled={disabled} open={open} onOpenChange={setOpen}>
      {label ? (
        <label className="flex w-full flex-col gap-2 text-md leading-[18px] font-medium text-text-default">
          {label}
          {trigger}
        </label>
      ) : (
        trigger
      )}
      <RadixSelect.Portal>
        <RadixSelect.Content position="popper" sideOffset={6} className="z-50 min-w-[var(--radix-select-trigger-width)]">
          <motion.div
            initial={{ opacity: 0, scaleY: 0.9, y: -4 }}
            animate={{ opacity: 1, scaleY: 1, y: 0 }}
            transition={pop}
            style={{ transformOrigin: 'var(--radix-select-content-transform-origin)' }}
            className="overflow-hidden rounded-lg border border-border-default bg-bg-canvas p-1 shadow-md"
          >
            <RadixSelect.Viewport>
              {options.map((o) => (
                <RadixSelect.Item
                  key={o.value}
                  value={o.value}
                  disabled={o.disabled}
                  className={cn(
                    'relative flex h-10 cursor-pointer items-center gap-2 rounded-md ps-3 pe-8 text-md text-text-default outline-none select-none',
                    'data-[highlighted]:bg-bg-subtle data-[state=checked]:text-text-brand data-[disabled]:cursor-not-allowed data-[disabled]:text-text-disabled',
                  )}
                >
                  {o.icon && <span className="inline-flex [&>svg]:size-4">{o.icon}</span>}
                  <RadixSelect.ItemText>{o.label}</RadixSelect.ItemText>
                  <RadixSelect.ItemIndicator className="absolute end-2 inline-flex text-text-brand">
                    <TickCircle size={16} variant="Bold" />
                  </RadixSelect.ItemIndicator>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </motion.div>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
