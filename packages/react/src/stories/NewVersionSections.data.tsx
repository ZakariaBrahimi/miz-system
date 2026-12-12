import type { ActivityRow, TopQrRow } from '../components/ActivityList';
import type { BarDatum } from '../components/BarChart';
import type { Status } from '../components/Badge';

/* Demo data for the partner "new version" sections (Figma 🚀 New Version). Names and emails are
   the placeholder set already used in the Figma file (example.com addresses). */

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: 'business' | 'technical';
  access: string;
  status: Extract<Status, 'active' | 'invite-expired' | 'suspended' | 'invite-sent'>;
}

const people: [string, UserRow['role'], string, UserRow['status']][] = [
  ['Annette Black', 'business', 'All V-TPEs', 'active'],
  ['Savannah Nguyen', 'business', '3 V-TPEs', 'active'],
  ['Cameron Williamson', 'business', '3 V-TPEs', 'invite-expired'],
  ['Kathryn Murphy', 'technical', 'All V-TPEs', 'invite-expired'],
  ['Jenny Wilson', 'business', 'View only', 'active'],
  ['Cody Fisher', 'business', '5 V-TPEs', 'suspended'],
  ['Theresa Webb', 'technical', '2 V-TPEs', 'invite-sent'],
  ['Floyd Miles', 'business', 'All V-TPEs', 'invite-expired'],
  ['Ralph Edwards', 'technical', '5 V-TPEs', 'invite-expired'],
];

export const users: UserRow[] = people.map(([name, role, access, status], i) => ({
  id: `u${i + 1}`,
  name,
  email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
  role,
  access,
  status,
}));

export interface VtpeRow {
  id: string;
  label: string;
  category: 'Business' | 'Classic';
  payout: 'bank-account' | 'balance';
  qrUsed: number;
  qrLimit: number;
  remaining?: number;
  created: string;
  active: boolean;
}

export const vtpes: VtpeRow[] = [
  { id: 'v1', label: 'My First QR Code', category: 'Business', payout: 'bank-account', qrUsed: 12, qrLimit: 15, remaining: 3, created: '12/12/2025', active: true },
  { id: 'v2', label: 'Boutique Hydra', category: 'Classic', payout: 'balance', qrUsed: 12, qrLimit: 15, created: '11/12/2025', active: false },
  { id: 'v3', label: 'Main counter', category: 'Business', payout: 'balance', qrUsed: 15, qrLimit: 15, remaining: 0, created: '10/12/2025', active: false },
  { id: 'v4', label: 'Terrace', category: 'Classic', payout: 'balance', qrUsed: 12, qrLimit: 15, created: '09/12/2025', active: false },
  { id: 'v5', label: 'Pop-up store', category: 'Business', payout: 'bank-account', qrUsed: 12, qrLimit: 15, created: '08/12/2025', active: true },
  { id: 'v6', label: 'Delivery desk', category: 'Classic', payout: 'balance', qrUsed: 12, qrLimit: 15, created: '06/12/2025', active: true },
  { id: 'v7', label: 'Kiosk Bab Ezzouar', category: 'Business', payout: 'bank-account', qrUsed: 12, qrLimit: 15, created: '04/12/2025', active: false },
  { id: 'v8', label: 'Service QR Code', category: 'Classic', payout: 'balance', qrUsed: 6, qrLimit: 10, created: '01/12/2025', active: true },
];

export const latest: ActivityRow[] = [
  { id: 't1', title: 'Cashier desk 1', subtitle: '12/12/2025 at 13:13:13', amount: '12,500.00 DZD', status: 'accepted' },
  { id: 't2', title: 'Cashier desk 2', subtitle: '12/12/2025 at 12:58:40', amount: '4,200.00 DZD', status: 'accepted' },
  { id: 't3', title: 'Terrace', subtitle: '12/12/2025 at 12:41:02', amount: '1,850.00 DZD', status: 'pending' },
  { id: 't4', title: 'Cashier desk 1', subtitle: '12/12/2025 at 12:20:19', amount: '9,900.00 DZD', status: 'failed' },
  { id: 't5', title: 'Cashier desk 2', subtitle: '12/12/2025 at 11:47:55', amount: '3,600.00 DZD', status: 'accepted' },
];

export const topQr: TopQrRow[] = [
  { id: 'q1', name: 'Cashier desk 1', type: 'static', payments: 60, amount: '48,500 DZD' },
  { id: 'q2', name: 'Cashier desk 2', type: 'static', payments: 44, amount: '36,200 DZD' },
  { id: 'q3', name: 'Terrace', type: 'static', payments: 31, amount: '24,050 DZD' },
  { id: 'q4', name: 'Online orders', type: 'dynamic', payments: 22, amount: '17,000 DZD' },
];

export const receivedPerDay: BarDatum[] = [
  { label: '01/12', fullLabel: '1 December', value: 52_400 },
  { label: '02/12', fullLabel: '2 December', value: 61_900 },
  { label: '03/12', fullLabel: '3 December', value: 48_200 },
  { label: '04/12', fullLabel: '4 December', value: 73_600 },
  { label: '05/12', fullLabel: '5 December', value: 89_950 },
  { label: '06/12', fullLabel: '6 December', value: 58_300 },
  { label: 'Today', fullLabel: 'Today', value: 28_000 },
];

export interface WithdrawalRow {
  id: string;
  date: string;
  requested: number;
  received?: number;
  status: Extract<Status, 'pending' | 'settled' | 'cancelled'>;
}

export const withdrawals: WithdrawalRow[] = [
  { id: '1234500000001234', date: '12/12/2025 at 13:13:13', requested: 50_000, status: 'pending' },
  ...Array.from({ length: 6 }, (_, i) => ({ id: `12345000000${12 + i}2345`, date: `${11 - i}/12/2025 at 10:2${i}:00`, requested: 50_000, received: 50_000, status: 'settled' as const })),
  { id: '1234500000192345', date: '03/12/2025 at 09:12:44', requested: 10_000, status: 'cancelled' },
];

export interface ApiKeyRow {
  id: string;
  label: string;
  secret: string;
  created: string;
  status: Extract<Status, 'active' | 'suspended' | 'pending' | 'inactive'>;
  by: string;
}

const keyStatuses: ApiKeyRow['status'][] = ['active', 'suspended', 'suspended', 'active', 'active', 'pending', 'active', 'active', 'inactive', 'pending'];
const keyOwners = ['Theresa Webb', 'Leslie Alexander', 'Floyd Miles', 'Dianne Russell', 'Dianne Russell', 'Jerome Bell', 'Arlene McCoy', 'Arlene McCoy', 'Jenny Wilson', 'Kathryn Murphy'];
export const apiKeys: ApiKeyRow[] = keyStatuses.map((status, i) => ({
  id: `k${i}`,
  label: i === 9 ? 'E-comm' : 'Landing page',
  // Synthetic demo values, not real credentials.
  secret: `mz_test_${'demo0000000000000000000000'.slice(0, 18)}${String(i).padStart(4, '0')}`,
  created: '13.04.2020 at 11:00',
  status,
  by: keyOwners[i]!,
}));

export interface PaymentLinkRow {
  id: string;
  title: string;
  amount: number;
  created: string;
  paid: number;
  status: 'active' | 'paid' | 'expired';
}

export const paymentLinks: PaymentLinkRow[] = [
  { id: 'link-x4f2', title: 'Invoice 204 · Atelier Kenza', amount: 86_300, created: '12/12/2025', paid: 1, status: 'paid' },
  { id: 'link-a91c', title: 'Catering deposit', amount: 25_000, created: '11/12/2025', paid: 0, status: 'active' },
  { id: 'link-77de', title: 'Workshop seats', amount: 4_500, created: '10/12/2025', paid: 12, status: 'active' },
  { id: 'link-3b0e', title: 'Repair estimate #88', amount: 12_000, created: '02/12/2025', paid: 0, status: 'expired' },
  { id: 'link-c2aa', title: 'Monthly subscription', amount: 1_500, created: '28/11/2025', paid: 34, status: 'active' },
];

export interface InvoiceRow {
  id: string;
  plan: string;
  period: string;
  paidOn: string;
  amount: string;
}

export const invoices: InvoiceRow[] = [
  { id: 'INV-2026-0112', plan: 'Starter · Monthly', period: '28/11 – 28/12/2026', paidOn: '28/11/2026', amount: '1,500 DA' },
  { id: 'INV-2026-0098', plan: 'Starter · Monthly', period: '28/10 – 28/11/2026', paidOn: '28/10/2026', amount: '1,500 DA' },
  { id: 'INV-2026-0081', plan: 'Starter · Monthly', period: '28/09 – 28/10/2026', paidOn: '30/09/2026', amount: '1,500 DA' },
  { id: 'INV-2026-0064', plan: 'Basic · Monthly', period: '28/08 – 28/09/2026', paidOn: '28/08/2026', amount: '990 DA' },
];
