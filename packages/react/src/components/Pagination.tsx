import { ArrowLeft2, ArrowRight2 } from '../icons';
import { motion } from 'motion/react';
import { useId } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: table footer "showing 1 to 1 of entries" + « ‹ 1 2 3 › » buttons.
 * Improvements: correct range copy ("Showing 1–9 of 27"), ellipsis for long ranges,
 * active page indicator slides, arrows mirror in RTL, aria-current on the active page.
 */
export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  /** Format the summary text (for i18n). */
  formatSummary?: (from: number, to: number, total: number) => string;
  className?: string;
}

export function pageRange(current: number, count: number): (number | '…')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const pages: (number | '…')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(count - 1, current + 1);
  if (start > 2) pages.push('…');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < count - 1) pages.push('…');
  pages.push(count);
  return pages;
}

export function Pagination({ page, pageSize, total, onPageChange, formatSummary, className }: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const layoutId = useId();
  const spring = useMizTransition(transitions.snappy);
  const summary = formatSummary ? formatSummary(from, to, total) : `Showing ${from}–${to} of ${total}`;
  const btn = 'focus-ring relative inline-flex size-8 items-center justify-center rounded-md border border-border-default bg-bg-canvas text-sm transition-colors hover:bg-bg-subtle disabled:pointer-events-none disabled:opacity-40';
  return (
    <nav aria-label="Pagination" className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      <p className="text-sm text-text-muted" aria-live="polite">
        {summary}
      </p>
      <div className="flex items-center gap-1.5">
        <button type="button" className={btn} aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ArrowLeft2 size={14} className="rtl:-scale-x-100" />
        </button>
        {pageRange(page, pages).map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="inline-flex size-8 items-center justify-center text-sm text-text-muted">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? 'page' : undefined}
              aria-label={`Page ${p}`}
              onClick={() => onPageChange(p)}
              className={cn(btn, p === page && 'border-transparent text-white hover:bg-transparent')}
            >
              {p === page && <motion.span layoutId={layoutId} transition={spring} className="absolute inset-0 rounded-md bg-action-primary" />}
              <span className="relative">{p}</span>
            </button>
          ),
        )}
        <button type="button" className={btn} aria-label="Next page" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
          <ArrowRight2 size={14} className="rtl:-scale-x-100" />
        </button>
      </div>
    </nav>
  );
}
