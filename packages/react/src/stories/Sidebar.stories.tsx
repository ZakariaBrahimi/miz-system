import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../components/Button';
import { PlanCard } from '../components/PlanCard';
import { Sidebar } from '../components/Sidebar';
import { SegmentedControl } from '../components/Tabs';
import { demoNav } from './Dashboard.data';

const meta: Meta<typeof Sidebar> = { title: 'Dashboard/Sidebar', component: Sidebar, tags: ['autodocs'], parameters: { miz: 'sidebar', layout: 'fullscreen' } };
export default meta;
function Demo() {
  const [active, setActive] = useState('users');
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="flex h-[720px]">
      <Sidebar
        items={demoNav}
        activeId={active}
        onNavigate={setActive}
        collapsed={collapsed}
        header={<SegmentedControl size="sm" fullWidth items={[{ value: 'business', label: 'Business' }, { value: 'technical', label: 'Technical' }]} />}
        footer={<PlanCard />}
      />
      <div className="p-6">
        <Button variant="secondary" onClick={() => setCollapsed((c) => !c)}>{collapsed ? 'Expand' : 'Collapse'} sidebar</Button>
      </div>
    </div>
  );
}
export const Default: StoryObj<typeof Sidebar> = { render: () => <Demo /> };
