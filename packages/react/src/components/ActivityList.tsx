import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { ArrowRight2, CloseCircle, Scan, TickCircle, Timer1 } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { DashboardCard } from './DashboardCard';

/*
 * Figma: "V-TPE · Latest transactions card" (9293:262958) and "Top QR codes card" (9304:269124):
 * white cards with a 16px title + "See all", then 56px rows. Transactions: a round status icon
 * (green check on success-50), title + date, amount + status on the right. QR codes: QR glyph,
 * name, a Static / Dynamic chip + "60 payments", amount; footer "+ 1 more QR code" + total.
 * Improvements: rows are buttons when clickable, status is spelled out (not colour only), rows
 * stagger in, and both lists have an empty state.
 */
export type ActivityStatus = 'accepted' | 'pending' | 'failed';

export interface ActivityRow {
  id: string;
  title: ReactNode;
  subtitle: ReactNode;
  amount: ReactNode;
  status: ActivityStatus;
  statusLabel?: string;
}

const statusIcon: Record<ActivityStatus, { icon: ReactNode; cls: string; label: string }> = {
  accepted: { icon: <TickCircle size={18} />, cls: 'bg-(--miz-dash-success-soft) text-success-500', label: 'Accepted' },
  pending: { icon: <Timer1 size={18} />, cls: 'bg-(--miz-dash-warning-soft) text-warning-500', label: 'Pending' },
  failed: { icon: <CloseCircle size={18} />, cls: 'bg-(--miz-dash-error-soft) text-error-500', label: 'Failed' },
};

function SeeAll({ onClick, label = 'See all' }: { onClick?: () => void; label?: string }) {
  if (!onClick) return null;
  return (
    <button type="button" onClick={onClick} className="focus-ring inline-flex items-center gap-0.5 rounded text-[13px] font-medium leading-normal text-primary-500 hover:text-primary-600">
      {label}
      <ArrowRight2 size={14} className="rtl:rotate-180" aria-hidden />
    </button>
  );
}

function Rows<T extends { id: string }>({ rows, onRowClick, render, empty }: { rows: T[]; onRowClick?: (r: T) => void; render: (r: T) => ReactNode; empty: ReactNode }) {
  const t = useMizTransition(transitions.base);
  if (!rows.length) return <p className="px-5 py-10 text-center text-[13px] leading-normal text-gray-500">{empty}</p>;
  return (
    <ul className="divide-y divide-border-default">
      {rows.map((r, i) => (
        <motion.li key={r.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ ...t, delay: (t as { duration?: number }).duration === 0 ? 0 : i * 0.04 }}>
          {onRowClick ? (
            <button type="button" onClick={() => onRowClick(r)} className="focus-ring flex w-full items-center gap-3 px-5 py-3 text-start hover:bg-gray-50">
              {render(r)}
            </button>
          ) : (
            <div className="flex items-center gap-3 px-5 py-3">{render(r)}</div>
          )}
        </motion.li>
      ))}
    </ul>
  );
}

export interface LatestTransactionsProps {
  rows: ActivityRow[];
  title?: ReactNode;
  onSeeAll?: () => void;
  onRowClick?: (row: ActivityRow) => void;
  className?: string;
}

export function LatestTransactions({ rows, title = 'Latest transactions', onSeeAll, onRowClick, className }: LatestTransactionsProps) {
  return (
    <DashboardCard flush title={title} aside={<SeeAll onClick={onSeeAll} />} className={className}>
      <Rows
        rows={rows}
        onRowClick={onRowClick}
        empty="No transactions yet."
        render={(r) => {
          const s = statusIcon[r.status];
          return (
            <>
              <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', s.cls)} aria-hidden>
                {s.icon}
              </span>
              <span className="min-w-0 flex-1 leading-normal">
                <span className="block truncate text-[14px] font-medium text-gray-900">{r.title}</span>
                <span className="block truncate text-[12px] text-gray-500">{r.subtitle}</span>
              </span>
              <span className="shrink-0 text-end leading-normal">
                <span className="block text-[14px] font-medium text-gray-900">{r.amount}</span>
                <span className="block text-[12px] text-gray-500">{r.statusLabel ?? s.label}</span>
              </span>
            </>
          );
        }}
      />
    </DashboardCard>
  );
}

export interface TopQrRow {
  id: string;
  name: ReactNode;
  type: 'static' | 'dynamic';
  payments: number;
  amount: ReactNode;
}

export interface TopQrCodesProps {
  rows: TopQrRow[];
  title?: ReactNode;
  /** Footer left, e.g. "+ 1 more QR code". */
  more?: ReactNode;
  /** Footer right, e.g. the total. */
  total?: ReactNode;
  onSeeAll?: () => void;
  onRowClick?: (row: TopQrRow) => void;
  className?: string;
}

export function QrTypeChip({ type }: { type: 'static' | 'dynamic' }) {
  return (
    <span className={cn('rounded-full px-1.5 py-px text-[10px] font-medium leading-normal', type === 'static' ? 'bg-(--miz-dash-tile-strong) text-primary-600' : 'bg-(--miz-dash-purple-soft) text-(--miz-dash-purple-text)')}>
      {type === 'static' ? 'Static' : 'Dynamic'}
    </span>
  );
}

export function TopQrCodes({ rows, title = 'Top QR codes', more, total, onSeeAll, onRowClick, className }: TopQrCodesProps) {
  return (
    <DashboardCard flush title={title} aside={<SeeAll onClick={onSeeAll} />} className={className}>
      <Rows
        rows={rows}
        onRowClick={onRowClick}
        empty="No QR code has received a payment yet."
        render={(r) => (
          <>
            <Scan size={20} className="shrink-0 text-primary-500" aria-hidden />
            <span className="min-w-0 flex-1 leading-normal">
              <span className="block truncate text-[14px] font-medium text-gray-900">{r.name}</span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-gray-500">
                <QrTypeChip type={r.type} />
                {r.payments} payments
              </span>
            </span>
            <span className="shrink-0 text-[14px] font-medium leading-normal text-gray-900">{r.amount}</span>
          </>
        )}
      />
      {(more || total) && (
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-default px-5 pt-3 text-[13px] leading-normal">
          <span className="text-gray-500">{more}</span>
          <span className="font-semibold text-gray-900">{total}</span>
        </div>
      )}
    </DashboardCard>
  );
}
