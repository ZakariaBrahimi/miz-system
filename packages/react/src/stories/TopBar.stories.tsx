import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { BalancePill } from '../components/BalancePill';
import { Button } from '../components/Button';
import { NotificationBell } from '../components/NotificationBell';
import { TopBar } from '../components/TopBar';
import { Logout, Setting2 } from '../icons';

const meta: Meta<typeof TopBar> = { title: 'Dashboard/Top bar', component: TopBar, tags: ['autodocs'], parameters: { miz: 'top-bar', layout: 'fullscreen' } };
export default meta;
function Demo() {
  const [n, setN] = useState(3);
  const [balance, setBalance] = useState(540893.1);
  return (
    <div>
      <TopBar
        user={{ name: 'Yacine Fares hierd', role: 'admin' }}
        balance={balance}
        notifications={n}
        onToggleSidebar={() => {}}
        onSearch={() => {}}
        onHelp={() => {}}
        onLanguage={() => {}}
        userMenu={[
          { label: 'Settings', icon: <Setting2 />, onSelect: () => {} },
          { label: 'Log out', icon: <Logout />, destructive: true, onSelect: () => {} },
        ]}
      />
      <div className="flex gap-3 p-6">
        <Button variant="secondary" onClick={() => setN(n + 1)}>New notification</Button>
        <Button variant="secondary" onClick={() => setBalance(balance + 12500)}>Receive 12,500 DA</Button>
      </div>
    </div>
  );
}
export const Default: StoryObj<typeof TopBar> = { render: () => <Demo /> };
export const Balance: StoryObj<typeof TopBar> = {
  parameters: { layout: 'centered' },
  render: () => <div className="flex items-center gap-4 rounded-lg bg-action-primary p-4"><BalancePill amount={540893.1} /><NotificationBell count={12} /></div>,
};
