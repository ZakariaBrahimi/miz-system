import type { Meta, StoryObj } from '@storybook/react-vite';
import { IconButton } from '../components/IconButton';
import { Edit2, Refresh2, Trash } from '../icons';

const meta: Meta<typeof IconButton> = {
  title: 'Components/Actions/Icon button',
  component: IconButton,
  tags: ['autodocs'],
  parameters: { miz: 'icon-button' },
  args: { label: 'Edit user', icon: <Edit2 />, tone: 'default', size: 'sm' },
};
export default meta;
export const Playground: StoryObj<typeof IconButton> = {};
export const RowActions: StoryObj<typeof IconButton> = {
  render: () => (
    <div className="flex gap-2">
      <IconButton label="Resend invite" icon={<Refresh2 />} />
      <IconButton label="Edit user" icon={<Edit2 />} />
      <IconButton label="Delete user" icon={<Trash />} tone="destructive" />
      <IconButton label="Invite already accepted" icon={<Refresh2 />} disabled />
    </div>
  ),
};
