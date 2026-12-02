import type { NavItem } from '../components/Sidebar';
import { Bank, ConvertCard, Element3, Link2, Profile2User, ReceiptItem, ScanBarcode, Wallet3 } from '../icons';

/** Shared demo data for dashboard stories. */
export const demoNav: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: (p) => <Element3 {...p} /> },
  { id: 'transactions', label: 'Transactions', icon: (p) => <ReceiptItem {...p} /> },
  {
    id: 'vtpe',
    label: 'V-TPE',
    icon: (p) => <ScanBarcode {...p} />,
    children: [
      { id: 'vtpe-static', label: 'Static QR Code' },
      { id: 'vtpe-dynamic', label: 'Dynamic QR Codes' },
      { id: 'vtpe-payments', label: 'Payments' },
    ],
  },
  { id: 'links', label: 'Payment Links', icon: (p) => <Link2 {...p} /> },
  { id: 'banks', label: 'Bank accounts', icon: (p) => <Bank {...p} /> },
  { id: 'users', label: 'Users Management', icon: (p) => <Profile2User {...p} /> },
  { id: 'withdrawals', label: 'Withdrawals', icon: (p) => <ConvertCard {...p} /> },
  { id: 'connected', label: 'Connected Accounts', icon: (p) => <Wallet3 {...p} /> },
];
