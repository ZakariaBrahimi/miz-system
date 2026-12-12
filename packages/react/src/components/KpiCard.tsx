import NumberFlow from '@number-flow/react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { DeltaPill } from './DashboardCard';
import { Skeleton } from './Skeleton';

/*
 * Figma: partner dashboard "KPI · Payment volume / Success rate / Average ticket / Active QR codes"
 * (9016:187554…). White card, 16px radius, 20×16 padding, 36px icon tile on #EEF6FA, 13px label,
 * delta pill on the right, 26px semibold value + 13px unit, and a sparkline or meter bottom right.
 * Improvements: numeric values count up with NumberFlow, a loading skeleton, optional link (whole
 * card becomes a button), and the visual (sparkline/meter) is a slot so any chart fits.
 */
export interface KpiCardProps {
  icon: ReactNode;
  label: ReactNode;
  /** A number animates (counts) between values; a string is shown as is ("12.4M"). */
  value: number | string;
  /** Number formatting when `value` is a number. */
  format?: ComponentProps<typeof NumberFlow>['format'];
  unit?: ReactNode;
  delta?: { trend: 'up' | 'down' | 'neutral'; label: ReactNode };
  /** Sparkline, Meter or anything ~110×36. */
  visual?: ReactNode;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

export function KpiCard({ icon, label, value, format, unit, delta, visual, loading, onClick, className }: KpiCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'flex h-[114px] min-w-0 flex-col gap-2.5 rounded-2xl border border-border-default bg-bg-canvas px-5 py-4 text-start',
        onClick && 'focus-ring transition-[border-color,box-shadow] duration-[var(--miz-duration-fast)] hover:border-primary-200 hover:shadow-sm',
        className,
      )}
    >
      <div className="flex w-full min-w-0 items-center gap-2.5">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-(--miz-dash-tile) text-primary-500 [&>svg]:size-5">{icon}</span>
        <span className="truncate text-[13px] font-medium leading-normal text-gray-500">{label}</span>
        <span className="flex-1" />
        {delta && !loading && <DeltaPill trend={delta.trend}>{delta.label}</DeltaPill>}
      </div>
      <div className="flex w-full min-w-0 items-end gap-3">
        {loading ? (
          <Skeleton className="h-8 w-28" />
        ) : (
          <p className="flex min-w-0 items-baseline gap-1.5 whitespace-nowrap leading-normal">
            <span className="text-[26px] font-semibold text-gray-900">
              {typeof value === 'number' ? <NumberFlow value={value} format={format} /> : value}
            </span>
            {unit && <span className="text-[13px] font-medium text-gray-400">{unit}</span>}
          </p>
        )}
        <span className="flex-1" />
        {!loading && visual && <span className="flex shrink-0 items-end self-stretch pb-0 [&>[role=progressbar]]:mb-3.5">{visual}</span>}
      </div>
    </Tag>
  );
}
