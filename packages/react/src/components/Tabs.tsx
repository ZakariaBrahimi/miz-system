import { Tabs as RadixTabs } from 'radix-ui';
import { motion } from 'motion/react';
import { useId, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: partner "tabs" (Existing/New, monthly/yearly billing switch, Business/Technical).
 * Two looks: `underline` (page tabs) and `pill` (segmented control). The indicator slides between
 * items with a shared-layout spring instead of jumping.
 */
export interface TabItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: 'underline' | 'pill';
  /** Panels keyed by item value. Omit to use as a pure switcher. */
  children?: (value: string) => ReactNode;
  fullWidth?: boolean;
  /** `sm` for tight spaces such as the sidebar workspace switch. */
  size?: 'sm' | 'md';
  className?: string;
}

export function Tabs({ items, value, defaultValue, onValueChange, variant = 'underline', children, fullWidth, size = 'md', className }: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? items[0]?.value ?? '');
  const active = value ?? inner;
  const layoutId = useId();
  const spring = useMizTransition(transitions.snappy);
  const fade = useMizTransition(transitions.base);
  const pill = variant === 'pill';

  return (
    <RadixTabs.Root
      value={active}
      onValueChange={(v) => {
        if (value === undefined) setInner(v);
        onValueChange?.(v);
      }}
      className={className}
    >
      <RadixTabs.List
        className={cn(
          'relative flex',
          pill ? 'gap-0.5 rounded-lg border border-border-default bg-bg-surface p-1' : 'gap-6 border-b border-border-default',
          fullWidth && '[&>*]:flex-1',
          !fullWidth && pill && 'inline-flex',
        )}
      >
        {items.map((item) => {
          const selected = item.value === active;
          return (
            <RadixTabs.Trigger
              key={item.value}
              value={item.value}
              disabled={item.disabled}
              className={cn(
                'focus-ring relative inline-flex items-center justify-center gap-2 whitespace-nowrap text-md transition-colors duration-[var(--miz-duration-fast)]',
                'disabled:cursor-not-allowed disabled:opacity-50',
                pill ? (size === 'sm' ? 'h-8 rounded-md px-2 text-sm [&_svg]:size-3.5' : 'h-9 rounded-md px-3') : 'h-11 px-1',
                selected ? (pill ? 'text-text-brand' : 'font-medium text-text-brand') : 'text-text-muted hover:text-text-default',
              )}
            >
              {selected && (
                <motion.span
                  layoutId={layoutId}
                  transition={spring}
                  className={cn('absolute', pill ? 'inset-0 rounded-md bg-bg-canvas shadow-xs' : 'inset-x-0 -bottom-px h-0.5 rounded-full bg-action-primary')}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2 [&>svg]:size-4">
                {item.icon}
                {item.label}
              </span>
            </RadixTabs.Trigger>
          );
        })}
      </RadixTabs.List>
      {children &&
        items.map((item) => (
          <RadixTabs.Content key={item.value} value={item.value} className="focus-ring mt-4 rounded-md">
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={fade}>
              {children(item.value)}
            </motion.div>
          </RadixTabs.Content>
        ))}
    </RadixTabs.Root>
  );
}

/** Pill-style switcher (Business / Technical, Monthly / Yearly). */
export function SegmentedControl(props: Omit<TabsProps, 'variant' | 'children'>) {
  return <Tabs {...props} variant="pill" />;
}
