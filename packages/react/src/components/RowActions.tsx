import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Copy, Edit2, Eye, Slash, TickCircle, Trash } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { Tooltip } from './Tooltip';

/*
 * Figma: "Row actions" (8993:193511, used 140×): 30px white squares with a 0.5px Gray 200 border and
 * 6px radius (view / edit / delete) plus an 80px "Disable" / "Enable" toggle (Component 212).
 * Improvements: every icon button has a tooltip + accessible name, delete is red on hover, the
 * enable/disable toggle announces its state (aria-pressed) and swaps with a short cross-fade,
 * and you only render the actions you pass.
 */
const square =
  'focus-ring inline-flex size-[30px] shrink-0 items-center justify-center rounded-[6px] border-[0.5px] border-border-default bg-bg-canvas text-gray-700 transition-colors duration-[var(--miz-duration-fast)] hover:bg-gray-50 [&>svg]:size-4 disabled:opacity-40';

export interface RowActionsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  /** Shows the Enable / Disable toggle. `true` means the item is enabled (so the button says Disable). */
  enabled?: boolean;
  onToggle?: (next: boolean) => void;
  /** Used in accessible names: "View transaction 1234". */
  itemLabel?: string;
  extra?: ReactNode;
  className?: string;
}

export function RowActions({ onView, onEdit, onDelete, enabled, onToggle, itemLabel, extra, className }: RowActionsProps) {
  const name = (verb: string) => (itemLabel ? `${verb} ${itemLabel}` : verb);
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {onView && (
        <Tooltip content="View">
          <button type="button" aria-label={name('View')} onClick={onView} className={square}>
            <Eye />
          </button>
        </Tooltip>
      )}
      {onEdit && (
        <Tooltip content="Edit">
          <button type="button" aria-label={name('Edit')} onClick={onEdit} className={square}>
            <Edit2 />
          </button>
        </Tooltip>
      )}
      {onDelete && (
        <Tooltip content="Delete">
          <button type="button" aria-label={name('Delete')} onClick={onDelete} className={cn(square, 'text-error-500 hover:border-error-100 hover:bg-error-50')}>
            <Trash />
          </button>
        </Tooltip>
      )}
      {onToggle && enabled !== undefined && <ToggleAction enabled={enabled} onToggle={onToggle} itemLabel={itemLabel} />}
      {extra}
    </div>
  );
}

export function ToggleAction({ enabled, onToggle, itemLabel, className }: { enabled: boolean; onToggle: (next: boolean) => void; itemLabel?: string; className?: string }) {
  const fade = useMizTransition(transitions.fast);
  return (
    <button
      type="button"
      aria-pressed={!enabled}
      aria-label={`${enabled ? 'Disable' : 'Enable'}${itemLabel ? ` ${itemLabel}` : ''}`}
      onClick={() => onToggle(!enabled)}
      className={cn(
        'focus-ring inline-flex h-[30px] w-20 shrink-0 items-center justify-center overflow-hidden rounded-[6px] border-[0.5px] border-border-default bg-bg-canvas px-2 text-[12px] leading-5 transition-colors',
        enabled ? 'text-error-500 hover:bg-error-50' : 'text-success-500 hover:bg-success-50',
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={String(enabled)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={fade} className="inline-flex items-center gap-1 [&>svg]:size-4">
          {enabled ? <Slash /> : <TickCircle />}
          {enabled ? 'Disable' : 'Enable'}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/*
 * Figma: "Small icon" (8993:193590): 12px copy glyph that turns into "✓ Copied".
 * Improvement: copies via the Clipboard API, announces "Copied" politely, resets after 1.6s, and
 * can shorten long ids (1234…456) while copying the full value.
 */
export interface CopyableIdProps {
  value: string;
  /** Show the first/last N characters with an ellipsis. */
  truncate?: number;
  className?: string;
  /** Classes for the text (the banner uses 16px white). */
  textClassName?: string;
}

export function CopyableId({ value, truncate, className, textClassName }: CopyableIdProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const fade = useMizTransition(transitions.fast);
  useEffect(() => () => clearTimeout(timer.current), []);
  const shown = truncate && value.length > truncate * 2 + 1 ? `${value.slice(0, truncate)}…${value.slice(-truncate)}` : value;
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(value);
    } catch {
      /* clipboard can be blocked; still show feedback */
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className={cn('whitespace-nowrap', textClassName)} title={shown !== value ? value : undefined}>
        {shown}
      </span>
      <button type="button" onClick={copy} aria-label={`Copy ${value}`} className="focus-ring inline-flex items-center gap-1 rounded text-[11px] leading-4 opacity-70 hover:opacity-100">
        <AnimatePresence mode="wait" initial={false}>
          {copied ? (
            <motion.span key="ok" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={fade} className="inline-flex items-center gap-1 text-success-500">
              <TickCircle size={12} />
              Copied
            </motion.span>
          ) : (
            <motion.span key="copy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="inline-flex">
              <Copy size={12} />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Copied' : ''}
      </span>
    </span>
  );
}
