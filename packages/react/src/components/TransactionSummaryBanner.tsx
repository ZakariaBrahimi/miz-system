import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import wave from '../assets/summary-wave.svg?raw';
import { ArrowLeft, Bank, CalendarEdit, Cards, DocumentDownload, Link, TickCircle } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { CopyableId } from './RowActions';

/*
 * Figma: "Transaction summary banner" (8993:194174): navy gradient (73.7°, #183345 → #3B7EAB) with a
 * faint wave, breadcrumb with back arrow, glass status chip, 24px amount + yellow currency + fee
 * chip, explanation line, yellow "Download Receipt", and a #2D4C60 strip of 4 facts
 * (Transaction ID with copy, Payment method, Payout to, Date time) separated by thin lines.
 * Improvements: the copy button works and confirms, the breadcrumb is a real <nav>, the facts strip
 * wraps to 2×2 then 1 column on small screens, and status/fee/facts are props.
 */
export interface TransactionSummaryBannerProps {
  breadcrumb?: { label: ReactNode; onClick?: () => void }[];
  onBack?: () => void;
  amount: ReactNode;
  currency?: ReactNode;
  fee?: ReactNode;
  note?: ReactNode;
  status?: { label: ReactNode; tone?: 'success' | 'error' | 'warning' };
  transactionId: string;
  paymentMethod: ReactNode;
  payoutTo: ReactNode;
  dateTime: ReactNode;
  onDownloadReceipt?: () => void;
  downloadLabel?: ReactNode;
  className?: string;
}

const statusTone = {
  success: 'border-[#86efac59] bg-[#3d94565c] text-[#4ade80]',
  error: 'border-[#fca5a559] bg-[#cc09125c] text-[#fca5a5]',
  warning: 'border-[#fcd34d59] bg-[#f790095c] text-[#fcd34d]',
};

export function TransactionSummaryBanner({
  breadcrumb = [],
  onBack,
  amount,
  currency = 'DZD',
  fee,
  note = 'The amount received is calculated after the fee and splits',
  status,
  transactionId,
  paymentMethod,
  payoutTo,
  dateTime,
  onDownloadReceipt,
  downloadLabel = 'Download Receipt',
  className,
}: TransactionSummaryBannerProps) {
  const press = useMizTransition(transitions.snappy);
  const facts = [
    { icon: <Link />, label: 'Transaction ID', value: <CopyableId value={transactionId} truncate={4} textClassName="text-[16px] font-medium leading-6 text-white" /> },
    { icon: <Cards />, label: 'Payment method', value: <span className="text-[14px] font-medium leading-[18px]">{paymentMethod}</span> },
    { icon: <Bank />, label: 'Payout To', value: <span className="text-[14px] font-medium leading-6">{payoutTo}</span> },
    { icon: <CalendarEdit />, label: 'Date time', value: <span className="text-[14px] font-semibold leading-6">{dateTime}</span> },
  ];

  return (
    <section
      className={cn('relative isolate flex flex-col justify-center gap-3 overflow-hidden rounded-lg p-3 text-white', className)}
      style={{ backgroundImage: 'linear-gradient(73.7deg, #183345 0%, #3b7eab 100%)' }}
    >
      <span aria-hidden className="pointer-events-none absolute left-[calc(50%+28px)] top-[calc(50%+81.5px)] -z-10 h-[295px] w-[1217px] -translate-x-1/2 -translate-y-1/2 [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: wave }} />

      <div className="flex items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
          {onBack && (
            <button type="button" onClick={onBack} aria-label="Back" className="focus-ring inline-flex size-[19px] items-center justify-center rounded-[4px] backdrop-blur-[2px] hover:bg-white/10 rtl:rotate-180">
              <ArrowLeft size={15.6} />
            </button>
          )}
          <ol className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium leading-5">
            {breadcrumb.map((b, i) => {
              const last = i === breadcrumb.length - 1;
              return (
                <li key={i} className="flex min-w-0 items-center gap-1.5">
                  {b.onClick && !last ? (
                    <button type="button" onClick={b.onClick} className="focus-ring truncate rounded text-gray-200 hover:text-white">
                      {b.label}
                    </button>
                  ) : (
                    <span className={cn('truncate', last ? 'text-white' : 'text-gray-200')} aria-current={last ? 'page' : undefined}>
                      {b.label}
                    </span>
                  )}
                  {!last && <span className="text-gray-200" aria-hidden>/</span>}
                </li>
              );
            })}
          </ol>
        </nav>
        {status && (
          <span className={cn('inline-flex h-5 shrink-0 items-center gap-1 rounded-full border-[0.7px] px-1.5 text-[10px] font-semibold', statusTone[status.tone ?? 'success'])}>
            {(status.tone ?? 'success') === 'success' && <TickCircle size={10} variant="Bold" />}
            {status.label}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-wrap items-center gap-[13px]">
            <p className="whitespace-nowrap">
              <span className="text-[24px] font-semibold leading-8">{amount} </span>
              <span className="text-[14px] font-medium leading-6 text-[#f5e51c]">{currency}</span>
            </p>
            {fee !== undefined && (
              <span className="inline-flex h-5 items-center rounded-full bg-white/[0.12] px-2 text-[10.9px] leading-[18px] backdrop-blur-[2px]">
                <span className="text-gray-200">Fee:</span>&nbsp;<span className="font-medium">{fee}</span>
              </span>
            )}
          </div>
          {note && <p className="text-[12px] leading-5 text-gray-200">{note}</p>}
        </div>
        {onDownloadReceipt && (
          <motion.button
            type="button"
            onClick={onDownloadReceipt}
            whileTap={{ scale: 0.97 }}
            transition={press}
            className="focus-ring inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-md bg-[#f7e61b] px-4 text-[12px] font-medium leading-5 text-black hover:bg-[#ffef3a]"
          >
            <DocumentDownload size={16} />
            {downloadLabel}
          </motion.button>
        )}
      </div>

      <dl className="grid grid-cols-1 gap-y-2 rounded-lg bg-[#2d4c60] px-3 py-2 sm:grid-cols-2 lg:h-[60px] lg:grid-cols-4 lg:gap-y-0">
        {facts.map((f, i) => (
          <div key={i} className={cn('flex min-w-0 items-center gap-3 lg:px-3', i > 0 && 'lg:border-s lg:border-white/15', i === 0 && 'lg:ps-0')}>
            <span className="inline-flex shrink-0 [&>svg]:size-4" aria-hidden>
              {f.icon}
            </span>
            <div className="flex min-w-0 flex-col">
              <dt className="text-[12px] leading-5 text-gray-200">{f.label}</dt>
              <dd className="truncate">{f.value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

