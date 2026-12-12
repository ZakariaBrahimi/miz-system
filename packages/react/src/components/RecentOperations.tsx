import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { ArrowRight } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { DashboardCard } from './DashboardCard';
import { Skeleton } from './Skeleton';
import { PaymentStatus, type PaymentStatusValue } from './TransactionTags';

/*
 * Figma: partner dashboard "Recent operations" (9016:187729): card with "View all →", Gray 50 header
 * row (12px medium Gray 500), rows 14px tall padding with a 13px title + 11px reference, method,
 * date, right-aligned 13px semibold amount, and a dot status pill.
 * Improvements: rows are clickable (open the transaction), rows stagger in, a loading skeleton and
 * an empty state, and under 640px each row becomes a two-line item instead of a squashed table.
 */
export interface OperationRow {
  id: string;
  title: ReactNode;
  reference?: ReactNode;
  method: ReactNode;
  date: ReactNode;
  amount: ReactNode;
  status: PaymentStatusValue;
}

export interface RecentOperationsProps {
  title?: ReactNode;
  rows: OperationRow[];
  onViewAll?: () => void;
  onRowClick?: (row: OperationRow) => void;
  loading?: boolean;
  empty?: ReactNode;
  className?: string;
}

export function RecentOperations({ title = 'Recent operations', rows, onViewAll, onRowClick, loading, empty = 'No operations yet.', className }: RecentOperationsProps) {
  const t = useMizTransition(transitions.base);
  return (
    <DashboardCard
      flush
      title={title}
      className={className}
      aside={
        onViewAll && (
          <button type="button" onClick={onViewAll} className="focus-ring group inline-flex items-center gap-1 rounded text-[13px] font-medium leading-normal text-primary-500 hover:text-primary-700">
            View all
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
          </button>
        )
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-0 border-collapse text-start max-sm:block">
          <thead className="bg-gray-50 max-sm:hidden">
            <tr className="text-[12px] font-medium leading-normal text-gray-500">
              <th scope="col" className="py-2.5 ps-5 text-start font-medium">Operation</th>
              <th scope="col" className="py-2.5 text-start font-medium">Method</th>
              <th scope="col" className="py-2.5 text-start font-medium">Date</th>
              <th scope="col" className="py-2.5 text-end font-medium">Amount</th>
              <th scope="col" className="py-2.5 pe-5 ps-4 text-start font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {loading
              ? Array.from({ length: 5 }, (_, i) => (
                  <tr key={i} className="border-t border-border-default max-sm:block">
                    <td colSpan={5} className="px-5 py-3.5 max-sm:block">
                      <Skeleton className="h-8 w-full" />
                    </td>
                  </tr>
                ))
              : rows.map((r, i) => (
                  <motion.tr
                    key={r.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...t, delay: (t as { duration?: number }).duration ? i * 0.04 : 0 }}
                    onClick={onRowClick ? () => onRowClick(r) : undefined}
                    className={cn(
                      'border-t border-border-default text-[13px] leading-normal max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-3 max-sm:gap-y-1 max-sm:px-5 max-sm:py-3',
                      onRowClick && 'cursor-pointer transition-colors hover:bg-gray-50/70',
                    )}
                  >
                    <td className="py-3.5 ps-5 max-sm:p-0">
                      {onRowClick ? (
                        <button type="button" onClick={(e) => (e.stopPropagation(), onRowClick(r))} className="focus-ring rounded text-start">
                          <OpTitle r={r} />
                        </button>
                      ) : (
                        <OpTitle r={r} />
                      )}
                    </td>
                    <td className="whitespace-nowrap py-3.5 text-gray-700 max-sm:col-start-1 max-sm:p-0 max-sm:text-[12px] max-sm:text-gray-500">{r.method}</td>
                    <td className="whitespace-nowrap py-3.5 text-gray-500 max-sm:hidden">{r.date}</td>
                    <td className="whitespace-nowrap py-3.5 text-end font-semibold text-gray-900 max-sm:col-start-2 max-sm:row-start-1 max-sm:p-0">{r.amount}</td>
                    <td className="py-3.5 pe-5 ps-4 max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0 max-sm:text-end">
                      <PaymentStatus status={r.status} variant="dot" />
                    </td>
                  </motion.tr>
                ))}
          </tbody>
        </table>
        {!loading && rows.length === 0 && <p className="border-t border-border-default px-5 py-10 text-center text-[13px] text-gray-500">{empty}</p>}
      </div>
    </DashboardCard>
  );
}

function OpTitle({ r }: { r: OperationRow }) {
  return (
    <span className="flex flex-col gap-px">
      <span className="font-medium text-gray-900">{r.title}</span>
      {r.reference && <span className="text-[11px] text-gray-400">{r.reference}</span>}
    </span>
  );
}
