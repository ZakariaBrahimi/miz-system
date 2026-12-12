import { DropdownMenu } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ArrowDown2, CloseCircle } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: "Filter dropdown" (8993:193242): 40px white button with "Filter by" + chevron; opens a
 * 146px menu of status chips (All / Active / Suspend / Invite Expired / Invite Sent, 28px pills);
 * once picked, the chip sits inside the button with a small ⊗ to clear it.
 * Improvements: keyboard-navigable radio menu (Radix), chevron flips, the chip pops in, ⊗ clears
 * without reopening the menu, and options take any tone so the same control filters payments.
 */
export type FilterTone = 'brand' | 'success' | 'warning' | 'error' | 'neutral' | 'yellow';

const chip: Record<FilterTone, string> = {
  brand: 'bg-primary-100 text-primary-600',
  success: 'bg-success-50 text-success-500',
  warning: 'bg-warning-50 text-warning-700',
  error: 'bg-error-50 text-error-500',
  neutral: 'bg-gray-50 text-primary-600',
  // Figma "Suspend": Secondary 600 on Secondary 50 is 1.9:1, so the text is darkened to Secondary 800.
  yellow: 'bg-secondary-50 text-secondary-800',
};

export interface FilterOption {
  value: string;
  label: string;
  tone?: FilterTone;
}

export interface FilterDropdownProps {
  options: FilterOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  label?: string;
  /** Option that means "no filter" (shown in the menu, never as a chip). */
  allValue?: string;
  className?: string;
}

export function FilterDropdown({ options, value, defaultValue = null, onValueChange, label = 'Filter by', allValue = 'all', className }: FilterDropdownProps) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const [open, setOpen] = useState(false);
  const current = value === undefined ? inner : value;
  const selected = options.find((o) => o.value === current && o.value !== allValue);
  const pop = useMizTransition(transitions.snappy);
  const menu = useMizTransition(transitions.fast);

  const set = (v: string | null) => {
    const next = v === allValue ? null : v;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  return (
    <div
      className={cn(
        'relative inline-flex h-10 min-w-[146px] items-center justify-between gap-1 rounded-md border border-border-default bg-bg-canvas px-2 shadow-xs transition-colors has-[>button:first-child:hover]:bg-gray-50',
        className,
      )}
    >
      <DropdownMenu.Root open={open} onOpenChange={setOpen}>
        {/* The trigger covers the whole control; the visible content sits on top without catching clicks. */}
        <DropdownMenu.Trigger aria-label={selected ? `${label}: ${selected.label}` : label} className="focus-ring absolute inset-0 rounded-md" />
        <AnimatePresence>
          {open && (
            <DropdownMenu.Portal forceMount>
              <DropdownMenu.Content asChild align="end" sideOffset={7} forceMount>
                <motion.div
                  initial={{ opacity: 0, y: -4, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.98 }}
                  transition={menu}
                  className="z-50 flex w-[146px] origin-top-right flex-col items-start rounded-md border border-border-default bg-bg-canvas px-1 py-2 shadow-md"
                >
                  <DropdownMenu.RadioGroup value={current ?? allValue} onValueChange={set} className="flex flex-col items-start gap-2">
                    {options.map((o) => (
                      <DropdownMenu.RadioItem
                        key={o.value}
                        value={o.value}
                        className={cn(
                          'inline-flex h-7 cursor-pointer items-center rounded-[19px] px-2.5 text-[12px] leading-5 outline-none data-[highlighted]:ring-2 data-[highlighted]:ring-primary-200 data-[state=checked]:font-medium',
                          chip[o.tone ?? 'neutral'],
                        )}
                      >
                        {o.label}
                      </DropdownMenu.RadioItem>
                    ))}
                  </DropdownMenu.RadioGroup>
                </motion.div>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          )}
        </AnimatePresence>
      </DropdownMenu.Root>
      <span aria-hidden className="pointer-events-none relative flex items-center gap-[5px]">
        <span className="text-[14px] leading-6 text-gray-600">{label}</span>
      </span>
      <AnimatePresence>
        {selected && (
          <motion.span
            key={selected.value}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={pop}
            className={cn('relative me-auto ms-[5px] inline-flex h-5 items-center gap-0.5 rounded-[6px] px-1 text-[12px] leading-5', chip[selected.tone ?? 'neutral'])}
          >
            <span aria-hidden>{selected.label}</span>
            <button type="button" aria-label={`Clear filter ${selected.label}`} onClick={() => set(null)} className="focus-ring inline-flex rounded-full">
              <CloseCircle size={10} />
            </button>
          </motion.span>
        )}
      </AnimatePresence>
      <motion.span aria-hidden animate={{ rotate: open ? 180 : 0 }} transition={pop} className="pointer-events-none relative ms-auto inline-flex text-gray-600">
        <ArrowDown2 size={16} />
      </motion.span>
    </div>
  );
}
