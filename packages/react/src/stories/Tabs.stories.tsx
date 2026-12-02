import type { Meta, StoryObj } from '@storybook/react-vite';
import { SegmentedControl, Tabs } from '../components/Tabs';
import { Briefcase, Code } from '../icons';

const meta: Meta<typeof Tabs> = { title: 'Components/Navigation/Tabs & segmented control', component: Tabs, tags: ['autodocs'], parameters: { miz: 'tabs' } };
export default meta;
export const Underline: StoryObj<typeof Tabs> = {
  render: () => (
    <div className="w-[480px]">
      <Tabs items={[{ value: 'existing', label: 'Existing account' }, { value: 'new', label: 'New account' }, { value: 'archived', label: 'Archived', disabled: true }]}>
        {(v) => <p className="text-md text-text-muted">Panel: {v}</p>}
      </Tabs>
    </div>
  ),
};
export const Segmented: StoryObj<typeof Tabs> = {
  render: () => (
    <div className="flex w-[420px] flex-col gap-6">
      <SegmentedControl items={[{ value: 'business', label: 'Business', icon: <Briefcase /> }, { value: 'technical', label: 'Technical', icon: <Code /> }]} />
      <SegmentedControl fullWidth items={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly · save 20%' }]} />
      <div className="w-[225px]">
        <SegmentedControl size="sm" fullWidth items={[{ value: 'business', label: 'Business', icon: <Briefcase /> }, { value: 'technical', label: 'Technical', icon: <Code /> }]} />
      </div>
    </div>
  ),
};
