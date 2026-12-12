import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

export interface LiveIndicatorProps {
  live: boolean;
  /** Makes the indicator a pause / resume toggle. */
  onLiveChange?: (live: boolean) => void;
  /** e.g. "Updated 12s ago", shown after the label. */
  detail?: string;
  className?: string;
}

/** "Live" pill with a pulsing dot. Clicking pauses real-time updates (aria-pressed). */
export function LiveIndicator({ live, onLiveChange, detail, className }: LiveIndicatorProps) {
  const content = (
    <>
      <span className="relative flex size-2" aria-hidden>
        {live && <span className="absolute inline-flex size-full animate-ping rounded-full bg-success-500 opacity-60 motion-reduce:animate-none" />}
        <span className={cn('relative inline-flex size-2 rounded-full', live ? 'bg-success-500' : 'bg-gray-400')} />
      </span>
      <span className="font-medium">{live ? 'Live' : 'Paused'}</span>
      {detail && <span className="text-gray-500">· {detail}</span>}
    </>
  );
  const cls = cn(
    'inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-[12px] leading-normal',
    live ? 'border-success-500/30 bg-(--miz-dash-success-soft) text-success-700' : 'border-border-default bg-gray-50 text-gray-600',
    className,
  );
  if (!onLiveChange) {
    return (
      <span className={cls} role="status">
        {content}
      </span>
    );
  }
  return (
    <button type="button" aria-pressed={live} aria-label={live ? 'Live updates on. Pause' : 'Live updates paused. Resume'} onClick={() => onLiveChange(!live)} className={cn('focus-ring', cls)}>
      {content}
    </button>
  );
}

export interface NewItemsPillProps {
  count: number;
  /** Singular / plural noun, default "transaction" / "transactions". */
  noun?: [string, string];
  onClick: () => void;
  className?: string;
}

/**
 * Floating "3 new transactions" pill. New rows wait behind it instead of shifting the table
 * under the user's cursor; clicking reveals them.
 */
export function NewItemsPill({ count, noun = ['transaction', 'transactions'], onClick, className }: NewItemsPillProps) {
  const t = useMizTransition(transitions.snappy);
  const label = `${count} new ${count === 1 ? noun[0] : noun[1]}`;
  return (
    <div aria-live="polite" className={cn('pointer-events-none flex justify-center', className)}>
      <AnimatePresence>
        {count > 0 && (
          <motion.button
            type="button"
            onClick={onClick}
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={t}
            className="focus-ring pointer-events-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-primary-600 px-3.5 text-[12px] font-medium leading-normal text-white shadow-[0_6px_16px_rgba(31,78,103,0.35)] hover:bg-primary-700"
          >
            <ArrowUp size={14} aria-hidden />
            <motion.span key={count} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }}>
              {label}
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
