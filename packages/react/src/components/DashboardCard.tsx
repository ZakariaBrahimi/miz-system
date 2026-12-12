import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';

/*
 * Figma: partner "Dashboard · redesign (fintech)" (9016:186873): white cards, 1px Gray 200 border,
 * 16px radius, 20px padding, 15px semibold title with an optional aside (legend, "30 days", "View all").
 */
export interface DashboardCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  /** Right side of the header: a link, a legend, a count. */
  aside?: ReactNode;
  /** Remove the body padding (tables that run edge to edge). */
  flush?: boolean;
  as?: 'section' | 'div' | 'article';
}

export function DashboardCard({ title, aside, flush, as: Tag = 'section', className, children, ...props }: DashboardCardProps) {
  return (
    <Tag className={cn('flex min-w-0 flex-col rounded-2xl border border-border-default bg-bg-canvas', flush ? 'pb-2 pt-5' : 'gap-4 p-5', className)} {...props}>
      {(title || aside) && (
        <header className={cn('flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5', flush && 'px-5 pb-3.5')}>
          {title && <h2 className="min-w-0 text-[15px] leading-normal font-semibold text-gray-900">{title}</h2>}
          {aside && <div className="ms-auto min-w-0">{aside}</div>}
        </header>
      )}
      {children}
    </Tag>
  );
}

/*
 * Figma: the "↑ 21.4%" / "↓ 3.1%" / "2 new" pills on the KPI cards and chart header.
 * Improvement: the arrow is aria-hidden and the direction is spelled out for screen readers.
 */
export interface DeltaPillProps {
  /** `up` is green, `down` is red, `neutral` is grey. */
  trend?: 'up' | 'down' | 'neutral';
  children: ReactNode;
  className?: string;
}

const deltaTone = {
  up: 'bg-(--miz-dash-success-soft) text-success-500',
  down: 'bg-(--miz-dash-error-soft) text-error-500',
  neutral: 'bg-gray-50 text-gray-500',
};

export function DeltaPill({ trend = 'neutral', children, className }: DeltaPillProps) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-[3px] text-[12px] leading-normal font-medium', deltaTone[trend], className)}>
      {trend !== 'neutral' && <span aria-hidden>{trend === 'up' ? '↑' : '↓'}</span>}
      {trend !== 'neutral' && <span className="sr-only">{trend === 'up' ? 'Up' : 'Down'}</span>}
      {children}
    </span>
  );
}
