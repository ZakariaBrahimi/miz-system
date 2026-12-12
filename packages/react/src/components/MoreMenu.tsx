import { DropdownMenu } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { More } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: "🧩 Users · More button" + "Actions menu" (9252:248847, 9246:249445): a 32px outlined
 * ••• square; the menu lists View details / Edit access / Re-send invite / Suspend / Delete with
 * icons, destructive items in red after a divider.
 * Improvements: Radix menu (arrow keys, type-ahead, Esc), the trigger names the row it acts on,
 * items can be disabled with a reason.
 */
export interface MoreMenuItem {
  label: ReactNode;
  icon?: ReactNode;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
  /** Shown under the label when disabled, e.g. "Owner can't be deleted". */
  hint?: ReactNode;
}

export interface MoreMenuProps {
  items: (MoreMenuItem | 'separator')[];
  /** Accessible name of the trigger, e.g. "Actions for Annette Black". */
  label: string;
  className?: string;
}

export function MoreMenu({ items, label, className }: MoreMenuProps) {
  const [open, setOpen] = useState(false);
  const t = useMizTransition(transitions.fast);
  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger
        aria-label={label}
        className={cn(
          'focus-ring inline-flex size-8 items-center justify-center rounded-md border border-border-default bg-bg-canvas text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900 data-[state=open]:border-primary-500 data-[state=open]:text-primary-600',
          className,
        )}
      >
        <More size={16} aria-hidden />
      </DropdownMenu.Trigger>
      <AnimatePresence>
        {open && (
          <DropdownMenu.Portal forceMount>
            <DropdownMenu.Content asChild align="end" sideOffset={6} forceMount>
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={t}
                className="z-50 min-w-52 rounded-xl border border-border-default bg-bg-canvas p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
              >
                {items.map((it, i) =>
                  it === 'separator' ? (
                    <DropdownMenu.Separator key={i} className="my-1 h-px bg-border-default" />
                  ) : (
                    <DropdownMenu.Item
                      key={i}
                      disabled={it.disabled}
                      onSelect={it.onSelect}
                      className={cn(
                        'flex cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 text-[13px] leading-normal outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
                        it.destructive ? 'text-error-500 data-[highlighted]:bg-(--miz-dash-error-soft)' : 'text-gray-800 data-[highlighted]:bg-gray-50',
                      )}
                    >
                      {it.icon && <span className="mt-px inline-flex shrink-0 [&>svg]:size-[18px]" aria-hidden>{it.icon}</span>}
                      <span>
                        <span className="block font-medium">{it.label}</span>
                        {it.disabled && it.hint && <span className="block text-[11px] text-gray-500">{it.hint}</span>}
                      </span>
                    </DropdownMenu.Item>
                  ),
                )}
              </motion.div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        )}
      </AnimatePresence>
    </DropdownMenu.Root>
  );
}
