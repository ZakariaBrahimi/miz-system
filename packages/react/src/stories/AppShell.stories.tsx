import type { Meta, StoryObj } from '@storybook/react-vite';
import { PageHeader } from '../components/AppShell';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { PlanCard } from '../components/PlanCard';

const meta: Meta<typeof PageHeader> = { title: 'Dashboard/App shell & page header', component: PageHeader, tags: ['autodocs'], parameters: { miz: 'app-shell', layout: 'padded' } };
export default meta;
export const Header: StoryObj<typeof PageHeader> = {
  args: { title: 'Users Management', description: 'Add new people to your team to help you with your management', actions: <Button>Create New User</Button> },
};
export const Plan: StoryObj<typeof PageHeader> = { render: () => <div className="w-[225px]"><PlanCard /></div> };
export const Logos: StoryObj<typeof PageHeader> = {
  parameters: { miz: 'logo' },
  render: () => (
    <div className="flex items-center gap-6">
      <Logo />
      <div className="rounded-md bg-action-primary p-3"><Logo inverse /></div>
    </div>
  ),
};
