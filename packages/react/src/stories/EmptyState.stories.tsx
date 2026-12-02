import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Profile2User } from '../icons';

const meta: Meta<typeof EmptyState> = {
  title: 'Components/Feedback/Empty state',
  component: EmptyState,
  tags: ['autodocs'],
  parameters: { miz: 'empty-state' },
  args: { icon: <Profile2User />, title: 'No team members yet', description: 'Invite people to help you manage payments, terminals and settlements.', action: <Button>Create New User</Button> },
};
export default meta;
export const Playground: StoryObj<typeof EmptyState> = {};
