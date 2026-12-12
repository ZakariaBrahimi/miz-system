import type { ReactNode } from 'react';
import { Bank, Global, Link2, ScanBarcode, Shop, Wallet } from '../icons';
import { cn } from '../lib/cn';

/*
 * Figma: "Transactions · Components" › Status & labels (8993:192291).
 * Source tag (5 variants): V-TPE Business / V-TPE Classic / Payment link / Gateway / Market:
 * 28px, 8px radius, 14px icon, 12px medium text, each with its own tint.
 * Improvement: one typed `source` prop instead of "Variant2…Variant5".
 */
export type TransactionSource = 'vtpe-business' | 'vtpe-classic' | 'payment-link' | 'gateway' | 'market';

const sources: Record<TransactionSource, { label: string; icon: ReactNode; cls: string }> = {
  'vtpe-business': { label: 'V-TPE Business', icon: <ScanBarcode />, cls: 'bg-(--miz-dash-tile-strong) text-primary-500' },
  'vtpe-classic': { label: 'V-TPE Classic', icon: <ScanBarcode />, cls: 'bg-(--miz-dash-tile-strong) text-primary-500' },
  'payment-link': { label: 'Payment link', icon: <Link2 />, cls: 'bg-(--miz-dash-purple-soft) text-(--miz-dash-purple-text)' },
  gateway: { label: 'Gateway', icon: <Global />, cls: 'bg-(--miz-dash-teal-soft) text-(--miz-dash-teal-text)' },
  market: { label: 'Market', icon: <Shop />, cls: 'bg-(--miz-dash-blue-soft) text-(--miz-dash-blue-text)' },
};

export function SourceTag({ source, children, className }: { source: TransactionSource; children?: ReactNode; className?: string }) {
  const s = sources[source];
  return (
    <span className={cn('inline-flex h-7 shrink-0 items-center gap-[3px] whitespace-nowrap rounded-md px-1.5 text-[12px] font-medium leading-5 [&>svg]:size-3.5', s.cls, className)}>
      {s.icon}
      {children ?? s.label}
    </span>
  );
}

/*
 * Payment status: two looks from Figma.
 *  - `soft` (Transactions table, 8993:193538): Accepted / Rejected / Failed, 28px pill, no dot.
 *  - `dot` (dashboard Recent operations, 9016:187756): Paid / Pending / Failed with a 6px dot.
 * Improvements: one component and one vocabulary; Figma's "Rejceted" typo fixed; "Failed" text uses
 * Warning 700 because Warning 500 on Warning 50 fails contrast (2.3:1).
 */
export type PaymentStatusValue = 'accepted' | 'paid' | 'pending' | 'failed' | 'rejected' | 'refunded';

const payment: Record<PaymentStatusValue, { label: string; soft: string; dot: string; dotColor: string }> = {
  accepted: { label: 'Accepted', soft: 'bg-success-50 text-success-500', dot: 'bg-(--miz-dash-success-soft) text-success-500', dotColor: 'bg-success-500' },
  paid: { label: 'Paid', soft: 'bg-success-50 text-success-500', dot: 'bg-(--miz-dash-success-soft) text-success-500', dotColor: 'bg-success-500' },
  pending: { label: 'Pending', soft: 'bg-(--miz-dash-warning-soft) text-(--miz-dash-warning-text)', dot: 'bg-(--miz-dash-warning-soft) text-(--miz-dash-warning-text-strong)', dotColor: 'bg-(--miz-dash-warning-text)' },
  failed: { label: 'Failed', soft: 'bg-warning-50 text-warning-700', dot: 'bg-(--miz-dash-error-soft) text-error-500', dotColor: 'bg-error-500' },
  rejected: { label: 'Rejected', soft: 'bg-error-50 text-error-500', dot: 'bg-(--miz-dash-error-soft) text-error-500', dotColor: 'bg-error-500' },
  refunded: { label: 'Refunded', soft: 'bg-gray-50 text-gray-600', dot: 'bg-gray-50 text-gray-600', dotColor: 'bg-gray-400' },
};

export interface PaymentStatusProps {
  status: PaymentStatusValue;
  variant?: 'soft' | 'dot';
  children?: ReactNode;
  className?: string;
}

export function PaymentStatus({ status, variant = 'soft', children, className }: PaymentStatusProps) {
  const p = payment[status];
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full text-[12px] leading-5',
        variant === 'dot' ? cn('px-2.5 py-0.5 font-medium', p.dot) : cn('h-7 px-2.5', p.soft),
        className,
      )}
    >
      {variant === 'dot' && <span aria-hidden className={cn('size-1.5 rounded-full', p.dotColor)} />}
      {children ?? p.label}
    </span>
  );
}

/*
 * Payout destination (8993:193573): "Bank Account" / "My Balance", 28px pill on #FBFBFB with a
 * Gray 100 border, 14px icon, 14px text.
 */
export type PayoutDestinationValue = 'bank-account' | 'balance';

export function PayoutDestination({ destination, children, className }: { destination: PayoutDestinationValue; children?: ReactNode; className?: string }) {
  const bank = destination === 'bank-account';
  return (
    <span className={cn('inline-flex h-7 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-gray-100 bg-(--miz-dash-footer) px-2 text-[14px] leading-6 text-gray-900 [&>svg]:size-3.5', className)}>
      {bank ? <Bank className="text-success-500" /> : <Wallet className="text-primary-500" />}
      {children ?? (bank ? 'Bank Account' : 'My Balance')}
    </span>
  );
}

/*
 * Payment method cell (Transactions table): small brand mark + name. Mizaniya Pay uses the
 * Primary 600 mark; CIB / Edahabia uses a card glyph.
 */
export type PaymentMethodValue = 'mizaniya-pay' | 'cib-edahabia' | 'gateway';

const methodLabel: Record<PaymentMethodValue, string> = { 'mizaniya-pay': 'Mizaniya Pay', 'cib-edahabia': 'CIB/Edahabia', gateway: 'Payment gateway' };

export function PaymentMethodLabel({ method, className }: { method: PaymentMethodValue; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-medium leading-5 text-primary-600', className)}>
      <span aria-hidden className={cn('inline-flex size-3.5 items-center justify-center rounded-full text-[8px] font-bold text-white', method === 'mizaniya-pay' ? 'bg-primary-600' : method === 'gateway' ? 'bg-[#116b63]' : 'bg-[#0d8a6a]')}>
        {method === 'mizaniya-pay' ? 'M' : method === 'gateway' ? 'G' : 'C'}
      </span>
      {methodLabel[method]}
    </span>
  );
}
