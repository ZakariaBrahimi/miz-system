import type { AreaChartPoint } from '../components/AreaChart';
import type { AttentionItemData } from '../components/AttentionList';
import type { DonutSegment } from '../components/DonutChart';
import type { OperationRow } from '../components/RecentOperations';
import type { PaymentMethodValue, PaymentStatusValue, PayoutDestinationValue, TransactionSource } from '../components/TransactionTags';
import { CardPos, CloseCircle, ScanBarcode, Warning2 } from '../icons';

/** Demo data for the Figma "🚀 New Version" stories (sample values from the design). */
const current = [1.2, 1.5, 1.35, 1.9, 1.7, 2.3, 2.1, 2.6, 2.4, 3.0, 2.8, 3.42, 3.1, 3.5];
const previous = [1.0, 1.1, 1.3, 1.2, 1.5, 1.4, 1.8, 1.7, 2.0, 1.9, 2.2, 2.1, 2.4, 2.3];
const days = ['Nov 8', 'Nov 11', 'Nov 14', 'Nov 17', 'Nov 20', 'Nov 23', 'Nov 26', 'Nov 28', 'Nov 30', 'Dec 2', 'Dec 3', 'Dec 4', 'Dec 6', 'Dec 7'];
const longDays = ['Sat, Nov 8', 'Tue, Nov 11', 'Fri, Nov 14', 'Mon, Nov 17', 'Thu, Nov 20', 'Sun, Nov 23', 'Wed, Nov 26', 'Fri, Nov 28', 'Sun, Nov 30', 'Tue, Dec 2', 'Wed, Dec 3', 'Thu, Dec 4', 'Sat, Dec 6', 'Sun, Dec 7'];

export const volumeSeries: AreaChartPoint[] = current.map((v, i) => ({
  label: days[i]!,
  tooltipLabel: longDays[i],
  value: Math.round(v * 1_000_000),
  previous: Math.round(previous[i]! * 1_000_000),
}));

export const methodSegments: DonutSegment[] = [
  { label: 'CIB / Edahabia', value: 6_720_000, color: '#1f4e67', display: '6.72M DZD' },
  { label: 'Mizaniya Pay', value: 3_850_000, color: '#2f769d', display: '3.85M DZD' },
  { label: 'Payment gateway', value: 1_870_000, color: '#9cc9e0', display: '1.87M DZD' },
];

export const operations: OperationRow[] = [
  { id: '1', title: 'Boutique Hydra · Cashier 1', reference: 'AL5BHJDH3TR', method: 'CIB / Edahabia', date: 'Dec 7, 11:04', amount: '12,000.00', status: 'paid' },
  { id: '2', title: 'Foshua Meeko', reference: 'AL5BHJDH3TS', method: 'Mizaniya Pay', date: 'Dec 7, 10:41', amount: '4,500.00', status: 'pending' },
  { id: '3', title: 'Payment link · Invoice 204', reference: 'AL5BHJDH3TU', method: 'Payment gateway', date: 'Dec 7, 09:12', amount: '86,300.00', status: 'paid' },
  { id: '4', title: 'Karim B.', reference: 'AL5BHJDH3TV', method: 'CIB / Edahabia', date: 'Dec 6, 18:55', amount: '2,150.00', status: 'failed' },
  { id: '5', title: 'Boutique Hydra · Terrace', reference: 'AL5BHJDH3TW', method: 'Mizaniya Pay', date: 'Dec 6, 17:20', amount: '7,900.00', status: 'paid' },
];

export const attention: AttentionItemData[] = [
  { id: 'sub', tone: 'warning', icon: <Warning2 />, title: 'Subscription ends in 5 days', description: 'Renew to keep QR payments active', action: { label: 'Renew' } },
  { id: 'wd', tone: 'error', icon: <CloseCircle />, title: 'Withdrawal rejected', description: '50,000 DZD · bank details mismatch', action: { label: 'Review' } },
  { id: 'vtpe', tone: 'brand', icon: <CardPos />, title: '3 V-TPEs left in your plan', description: '10 of 13 used', action: { label: 'Upgrade' } },
  { id: 'qr', tone: 'brand', icon: <ScanBarcode />, title: '1 QR code left', description: 'Create more by upgrading', action: { label: 'Manage' } },
];

export interface TxRow {
  id: string;
  source: TransactionSource;
  method: PaymentMethodValue;
  payout: PayoutDestinationValue;
  date: string;
  amount: number;
  status: PaymentStatusValue;
}

const srcs: TransactionSource[] = ['vtpe-business', 'vtpe-business', 'vtpe-classic', 'vtpe-classic', 'payment-link', 'gateway', 'payment-link', 'market', 'gateway', 'vtpe-classic'];
const methods: PaymentMethodValue[] = ['mizaniya-pay', 'cib-edahabia'];
const statuses: PaymentStatusValue[] = ['accepted', 'rejected', 'failed', 'accepted', 'failed', 'accepted', 'failed', 'accepted', 'rejected', 'accepted'];

export const transactions: TxRow[] = srcs.map((source, i) => ({
  id: `1234500000${String(i).padStart(2, '0')}12345`,
  source,
  method: methods[i % 2]!,
  payout: i % 3 === 0 || i % 4 === 0 ? 'bank-account' : 'balance',
  date: '12/12/2025 at 13:13:13',
  amount: 200,
  status: statuses[i]!,
}));
