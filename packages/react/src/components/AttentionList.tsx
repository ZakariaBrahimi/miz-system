import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { CloseCircle } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { DashboardCard } from './DashboardCard';

/*
 * Figma: partner dashboard "Needs your attention" (9016:187822): card with a red count pill and
 * rows on Gray 50 (12px padding/radius): 36px tinted icon tile, 13px title, 12px description and a
 * 13px semibold Primary 500 action on the right.
 * Improvements: rows can be dismissed and collapse away smoothly, the count follows the rows,
 * actions are real buttons, and there is an all-clear state when nothing is left.
 */
export type AttentionTone = 'warning' | 'error' | 'brand' | 'success';

const tileTone: Record<AttentionTone, string> = {
  warning: 'bg-(--miz-dash-warning-soft) text-(--miz-dash-warning-text)',
  error: 'bg-(--miz-dash-error-soft) text-error-500',
  brand: 'bg-(--miz-dash-tile) text-primary-500',
  success: 'bg-(--miz-dash-success-soft) text-success-500',
};

export interface AttentionItemData {
  id: string;
  tone?: AttentionTone;
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: { label: string; onClick?: () => void };
}

export interface AttentionItemProps extends Omit<AttentionItemData, 'id'> {
  onDismiss?: () => void;
  className?: string;
}

export function AttentionItem({ tone = 'brand', icon, title, description, action, onDismiss, className }: AttentionItemProps) {
  return (
    <div className={cn('group relative flex w-full items-center gap-3 rounded-lg bg-gray-50 p-3', className)}>
      <span className={cn('inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] [&>svg]:size-5', tileTone[tone])}>{icon}</span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-normal">
        <p className="text-[13px] font-medium text-gray-900">{title}</p>
        {description && <p className="text-[12px] text-gray-500">{description}</p>}
      </div>
      {action && (
        <button type="button" onClick={action.onClick} className="focus-ring shrink-0 rounded-md px-1 text-[13px] font-semibold leading-normal text-primary-500 hover:text-primary-700">
          {action.label}
        </button>
      )}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="focus-ring absolute -end-1.5 -top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-bg-canvas text-gray-400 opacity-0 shadow-xs transition-opacity hover:text-gray-700 focus-visible:opacity-100 group-hover:opacity-100"
        >
          <CloseCircle size={16} />
        </button>
      )}
    </div>
  );
}

export interface AttentionListProps {
  title?: ReactNode;
  items: AttentionItemData[];
  onDismiss?: (id: string) => void;
  /** Shown when `items` is empty. */
  empty?: ReactNode;
  className?: string;
}

export function AttentionList({ title = 'Needs your attention', items, onDismiss, empty = 'You’re all caught up.', className }: AttentionListProps) {
  const t = useMizTransition(transitions.base);
  const pop = useMizTransition(transitions.bouncy);
  return (
    <DashboardCard
      title={title}
      className={cn('gap-3', className)}
      aside={
        items.length > 0 && (
          <motion.span key={items.length} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={pop} className="rounded-full bg-(--miz-dash-error-soft) px-2 py-0.5 text-[12px] font-semibold leading-normal text-error-500">
            {items.length}
            <span className="sr-only"> items</span>
          </motion.span>
        )
      }
    >
      <ul className="flex flex-col">
        <AnimatePresence initial={false}>
          {items.map((it) => (
            <motion.li key={it.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={t} className="overflow-visible">
              <div className="pb-3 [li:last-child>&]:pb-0">
                <AttentionItem {...it} onDismiss={onDismiss ? () => onDismiss(it.id) : undefined} />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {items.length === 0 && <p className="py-6 text-center text-[13px] text-gray-500">{empty}</p>}
    </DashboardCard>
  );
}
