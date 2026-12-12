import { useState, type ReactNode } from 'react';
import { AppShell } from '../components/AppShell';
import { BottomNav, type BottomNavItem } from '../components/BottomNav';
import { ColorModeToggle, type ColorMode } from '../components/ColorMode';
import { PlanCard } from '../components/PlanCard';
import { Sidebar, type NavItem } from '../components/Sidebar';
import { SegmentedControl } from '../components/Tabs';
import { TopBar } from '../components/TopBar';
import {
  Add,
  Bank,
  Briefcase,
  Code,
  ConvertCard,
  Crown1,
  DocumentText,
  Element3,
  Key,
  Link2,
  Profile2User,
  ReceiptItem,
  ScanBarcode,
  ShieldTick,
  Wallet3,
  Activity,
  DirectSend,
} from '../icons';

/* Shared frame for the partner "new version" story pages: top bar (with the dark-mode switch),
   workspace-aware sidebar (Business / Technical, as in Figma), and the phone bottom nav. */

export const businessNav: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: (p) => <Element3 {...p} /> },
  { id: 'transactions', label: 'Transactions', icon: (p) => <ReceiptItem {...p} /> },
  {
    id: 'vtpe',
    label: 'V-TPE',
    icon: (p) => <ScanBarcode {...p} />,
    children: [
      { id: 'vtpe-management', label: 'Management' },
      { id: 'vtpe-qr', label: 'Static QR Codes' },
    ],
  },
  { id: 'links', label: 'Payment links', icon: (p) => <Link2 {...p} /> },
  { id: 'banks', label: 'Bank accounts', icon: (p) => <Bank {...p} /> },
  { id: 'users', label: 'Users Management', icon: (p) => <Profile2User {...p} /> },
  { id: 'withdrawals', label: 'Withdrawals', icon: (p) => <ConvertCard {...p} /> },
  { id: 'billing', label: 'Plan & billing', icon: (p) => <Crown1 {...p} /> },
  { id: 'connected', label: 'Connected Accounts', icon: (p) => <Wallet3 {...p} /> },
];

export const technicalNav: NavItem[] = [
  { id: 'keys', label: 'API Keys', icon: (p) => <Key {...p} /> },
  { id: 'vtpe', label: 'V-TPE', icon: (p) => <ScanBarcode {...p} /> },
  { id: 'gateway-keys', label: 'Gateway Keys', icon: (p) => <ShieldTick {...p} /> },
  { id: 'api-logs', label: 'API Logs', icon: (p) => <Activity {...p} /> },
  { id: 'webhooks', label: 'Webhooks Logs', icon: (p) => <DirectSend {...p} /> },
  { id: 'docs', label: 'Documentation', icon: (p) => <DocumentText {...p} /> },
];

const phoneNav: BottomNavItem[] = [
  { id: 'dashboard', label: 'Home', icon: Element3 },
  { id: 'transactions', label: 'Payments', icon: ReceiptItem },
  { id: 'vtpe-management', label: 'V-TPE', icon: ScanBarcode },
  { id: 'withdrawals', label: 'Withdraw', icon: ConvertCard, badge: 1 },
];

function initialMode(): ColorMode {
  return typeof document !== 'undefined' && document.documentElement.getAttribute('data-miz-mode') === 'dark' ? 'dark' : 'light';
}

export function Shell({ active, workspace: initialWorkspace = 'business', children }: { active: string; workspace?: 'business' | 'technical'; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [workspace, setWorkspace] = useState<string>(initialWorkspace);
  const [current, setCurrent] = useState(active);
  const [mode, setMode] = useState<ColorMode>(initialMode);
  return (
    <div data-miz-mode={mode} className="contents">
      <AppShell
        className="bg-(--miz-dash-page)"
        topBar={
          <TopBar
            user={{ name: 'Yacine Fares hierd', role: 'admin' }}
            balance={540893.1}
            notifications={12}
            onToggleSidebar={() => setCollapsed((c) => !c)}
            onSearch={() => {}}
            onHelp={() => {}}
            onLanguage={() => {}}
            actions={<ColorModeToggle tone="onBrand" mode={mode} onModeChange={setMode} className="size-9" />}
          />
        }
        sidebar={
          <Sidebar
            className="hidden md:flex"
            items={workspace === 'technical' ? technicalNav : businessNav}
            activeId={current}
            onNavigate={setCurrent}
            collapsed={collapsed}
            header={
              <SegmentedControl
                fullWidth
                size="sm"
                value={workspace}
                onValueChange={setWorkspace}
                items={[
                  { value: 'business', label: 'Business', icon: <Briefcase /> },
                  { value: 'technical', label: 'Technical', icon: <Code /> },
                ]}
              />
            }
            footer={<PlanCard />}
          />
        }
        bottomNav={<BottomNav items={phoneNav} activeId={current} onNavigate={setCurrent} action={{ label: 'New payment link', icon: <Add />, onClick: () => {} }} />}
      >
        {children}
      </AppShell>
    </div>
  );
}

export const ghostBtn =
  'focus-ring inline-flex h-10 items-center gap-2 rounded-[10px] border border-border-default bg-bg-canvas px-3.5 text-[13px] font-medium leading-normal text-gray-700 hover:bg-gray-50 [&>svg]:size-[18px]';
export const primaryBtn =
  'focus-ring inline-flex h-10 items-center gap-2 rounded-[10px] bg-primary-600 px-4 text-[14px] font-medium leading-normal text-white hover:bg-primary-700 [&>svg]:size-[18px]';

