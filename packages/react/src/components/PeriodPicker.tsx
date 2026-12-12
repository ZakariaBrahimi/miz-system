import { motion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: partner dashboard "Period" (9016:187502): Today / 7D / 30D / 12M in a white bordered
 * group (4px padding, 10px radius), 13px medium labels, the active one filled Primary 600.
 * Improvements: the fill slides between options, it is a proper radio group (arrow keys move and
 * select, one tab stop), and it stays usable on small screens by scrolling sideways.
 */
export interface PeriodOption<T extends string> {
  value: T;
  label: ReactNode;
  disabled?: boolean;
}

export interface PeriodPickerProps<T extends string> {
  options: PeriodOption<T>[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  /** Accessible name of the group, e.g. "Period". */
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function PeriodPicker<T extends string>({ options, value, defaultValue, onValueChange, label, size = 'md', className }: PeriodPickerProps<T>) {
  const [inner, setInner] = useState<T | undefined>(defaultValue ?? options[0]?.value);
  const active = value ?? inner;
  const layoutId = useId();
  const spring = useMizTransition(transitions.snappy);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (v: T) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const dir = document.dir === 'rtl' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') ? -step : step;
    for (let i = 1; i <= options.length; i++) {
      const next = (index + dir * i + options.length) % options.length;
      const opt = options[next]!;
      if (!opt.disabled) {
        select(opt.value);
        refs.current[next]?.focus();
        break;
      }
    }
  };

  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex max-w-full gap-0.5 overflow-x-auto rounded-[10px] border border-border-default bg-bg-canvas p-1', className)}>
      {options.map((o, i) => {
        const selected = o.value === active;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            disabled={o.disabled}
            onClick={() => select(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'focus-ring relative shrink-0 whitespace-nowrap rounded-[7px] font-medium leading-normal transition-colors duration-[var(--miz-duration-fast)] disabled:opacity-40',
              size === 'sm' ? 'px-2.5 py-1 text-[12px]' : 'px-3.5 py-1.5 text-[13px]',
              selected ? 'text-white' : 'text-gray-500 hover:text-gray-900',
            )}
          >
            {selected && <motion.span layoutId={layoutId} transition={spring} className="absolute inset-0 rounded-[7px] bg-primary-600" />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
