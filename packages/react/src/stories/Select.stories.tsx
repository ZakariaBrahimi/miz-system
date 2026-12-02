import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select } from '../components/Select';

const meta: Meta<typeof Select> = {
  title: 'Components/Forms/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: { miz: 'select' },
  args: {
    label: 'Business type',
    placeholder: 'Choose a type',
    options: [
      { value: 'retail', label: 'Retail' },
      { value: 'services', label: 'Services' },
      { value: 'online', label: 'Online shop' },
    ],
  },
  decorators: [(S) => <div className="w-[361px]"><S /></div>],
};
export default meta;
export const Field: StoryObj<typeof Select> = {};
export const Toolbar: StoryObj<typeof Select> = {
  render: () => (
    <div className="flex gap-3">
      <Select variant="toolbar" aria-label="Filter by" placeholder="Filter by" options={[{ value: 'active', label: 'Active' }, { value: 'pending', label: 'Pending' }, { value: 'archived', label: 'Archived' }]} />
      <Select variant="toolbar" aria-label="Sort by" placeholder="Sort by" options={[{ value: 'new', label: 'Newest' }, { value: 'old', label: 'Oldest' }]} />
    </div>
  ),
};
