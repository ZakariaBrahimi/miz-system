import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Badge, StatusBadge, type Status } from '../components/Badge';
import { Button } from '../components/Button';

const meta: Meta<typeof StatusBadge> = {
  title: 'Components/Data display/Status badge',
  component: StatusBadge,
  tags: ['autodocs'],
  parameters: { miz: 'badge' },
  args: { status: 'active' },
};
export default meta;
export const Playground: StoryObj<typeof StatusBadge> = {};
export const AllStatuses: StoryObj<typeof StatusBadge> = {
  render: () => (
    <div className="flex max-w-[520px] flex-wrap gap-3">
      {(['all', 'active', 'inactive', 'deleted', 'pending', 'suspended', 'invite-sent', 'invite-expired', 'settled', 'rejected', 'cancelled'] as Status[]).map((s) => (
        <StatusBadge key={s} status={s} />
      ))}
      <Badge tone="brand" dot={false}>Business</Badge>
    </div>
  ),
};
function Change() {
  const order: Status[] = ['invite-sent', 'active', 'suspended', 'deleted'];
  const [i, setI] = useState(0);
  return (
    <div className="flex items-center gap-4">
      <StatusBadge status={order[i % order.length]!} />
      <Button size="sm" variant="secondary" onClick={() => setI(i + 1)}>Change status</Button>
    </div>
  );
}
export const CrossFade: StoryObj<typeof StatusBadge> = { render: () => <Change /> };
