import { cn } from '../lib/cn';
import { Skeleton } from './Skeleton';

/*
 * Whole-page loading skeletons that mirror the real layouts, so nothing jumps when data lands.
 * Wrapped in role="status" with a visually hidden label; the shimmer stops under reduced motion.
 */

function Card({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <div className={cn('rounded-2xl border border-border-default bg-bg-canvas p-5', className)}>{children}</div>;
}

function Header({ actions = 1 }: { actions?: number }) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="flex-1 space-y-2.5">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      {Array.from({ length: actions }, (_, i) => (
        <Skeleton key={i} className="h-10 w-32 rounded-[10px]" />
      ))}
    </div>
  );
}

export function DashboardSkeleton({ className }: { className?: string }) {
  return (
    <div role="status" aria-busy="true" className={cn('flex flex-col gap-5', className)}>
      <span className="sr-only">Loading dashboard</span>
      <Header actions={2} />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[400px_1fr]">
        <Skeleton className="h-[248px] rounded-[20px]" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Card key={i} className="h-[114px] space-y-4">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-9 rounded-[10px]" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-7 w-24" />
            </Card>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]">
        <Card className="h-[380px] space-y-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-8 w-52" />
          <Skeleton className="h-[240px] w-full rounded-lg" />
        </Card>
        <Card className="flex h-[380px] flex-col items-center gap-6">
          <Skeleton className="h-5 w-36 self-start" />
          <Skeleton className="size-40 rounded-full" />
          <div className="w-full space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </Card>
      </div>
    </div>
  );
}

export interface TablePageSkeletonProps {
  /** Number of stat cards above the table (0 to hide). */
  stats?: number;
  rows?: number;
  columns?: number;
  className?: string;
}

export function TablePageSkeleton({ stats = 4, rows = 8, columns = 6, className }: TablePageSkeletonProps) {
  return (
    <div role="status" aria-busy="true" className={cn('flex flex-col gap-5', className)}>
      <span className="sr-only">Loading page</span>
      <Header />
      {stats > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: stats }, (_, i) => (
            <Card key={i} className="space-y-4 p-4">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-7 rounded-md" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-6 w-32" />
            </Card>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-10 w-full max-w-xs rounded-md" />
        <Skeleton className="h-10 w-36 rounded-md" />
        <Skeleton className="h-10 w-36 rounded-md" />
      </div>
      <div className="overflow-hidden rounded-xl border border-border-default bg-bg-canvas">
        <div className="flex gap-6 bg-gray-50 px-4 py-3.5">
          {Array.from({ length: columns }, (_, i) => (
            <Skeleton key={i} className="h-4 flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center gap-6 border-t border-border-default px-4 py-4">
            {Array.from({ length: columns }, (_, i) => (
              <Skeleton key={i} className={cn('h-4 flex-1', i === columns - 1 && 'h-7 max-w-20 rounded-md')} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
