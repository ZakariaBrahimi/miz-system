import NumberFlow from '@number-flow/react';
import type { ComponentProps, ReactNode } from 'react';
import { ArrowDown, ArrowUp } from '../icons';
import { cn } from '../lib/cn';
import { Skeleton } from './Skeleton';

/*
 * Figma: "🧩 Transactions · Stat card" (9285:248975): Color (Primary / Blue / Green / Purple / Red /
 * Orange icon tile) × Trend (Up green / Down red). 274px, 12px radius, 28px tile, 14px label,
 * 20px Primary 600 value, #FBFBFB footer with "↑ + 21% than last week".
 * Improvements: value counts up, loading skeleton, `selected` state so a row of cards can act as a
 * filter (e.g. click "Payment link" to filter the table), trend direction announced to screen readers.
 */
export type StatCardColor = 'primary' | 'blue' | 'green' | 'purple' | 'red' | 'orange';

const tile: Record<StatCardColor, string> = {
  primary: 'bg-primary-500',
  blue: 'bg-[#007aff]',
  green: 'bg-success-500',
  purple: 'bg-[#af52de]',
  red: 'bg-error-500',
  orange: 'bg-warning-500',
};

export interface StatCardProps {
  icon: ReactNode;
  label: ReactNode;
  value: number | string;
  /** Defaults to 2 decimals, e.g. 1200.00. */
  format?: ComponentProps<typeof NumberFlow>['format'];
  /** Currency suffix, "DA" in Figma. */
  unit?: ReactNode;
  color?: StatCardColor;
  trend?: { direction: 'up' | 'down'; value: ReactNode; caption?: ReactNode };
  loading?: boolean;
  /** Makes the card a toggle button (filter chips row). */
  onClick?: () => void;
  selected?: boolean;
  className?: string;
}

export function StatCard({
  icon,
  label,
  value,
  format = { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false },
  unit = 'DA',
  color = 'primary',
  trend,
  loading,
  onClick,
  selected,
  className,
}: StatCardProps) {
  const Tag = onClick ? 'button' : 'div';
  const up = trend?.direction === 'up';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-pressed={onClick ? Boolean(selected) : undefined}
      className={cn(
        'flex min-w-0 flex-col overflow-hidden rounded-lg border bg-bg-canvas text-start',
        selected ? 'border-primary-500 ring-2 ring-primary-100' : 'border-border-default',
        onClick && 'focus-ring transition-[border-color,box-shadow] duration-[var(--miz-duration-fast)] hover:border-primary-300',
        className,
      )}
    >
      <div className="flex w-full flex-col gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={cn('inline-flex size-7 shrink-0 items-center justify-center rounded-[4px] text-white [&>svg]:size-4', tile[color])}>{icon}</span>
          <span className="truncate text-[14px] font-medium leading-6 text-(--miz-semantic-text-default)">{label}</span>
        </div>
        {loading ? (
          <Skeleton className="h-7 w-32" />
        ) : (
          <p className="truncate text-[20px] font-medium leading-7 text-primary-600">
            {typeof value === 'number' ? <NumberFlow value={value} format={format} /> : value}
            {unit && <> {unit}</>}
          </p>
        )}
      </div>
      {trend && (
        <div className="flex w-full items-center gap-2 border-t border-border-default bg-(--miz-dash-footer) px-4 py-2 text-[12px] leading-5">
          {up ? <ArrowUp size={12} className="shrink-0 text-success-500" aria-hidden /> : <ArrowDown size={12} className="shrink-0 text-error-500" aria-hidden />}
          <span className="truncate">
            <span className="sr-only">{up ? 'Up' : 'Down'} </span>
            <span className={up ? 'text-success-500' : 'text-error-500'}>{trend.value}</span>{' '}
            <span className="text-gray-500">{trend.caption ?? 'than last week'}</span>
          </span>
        </div>
      )}
    </Tag>
  );
}
