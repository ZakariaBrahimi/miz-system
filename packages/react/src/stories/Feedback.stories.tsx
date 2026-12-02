import type { Meta, StoryObj } from '@storybook/react-vite';
import { Edit2, Key, Notification, Refresh2, Trash } from '../icons';
import { useState } from 'react';
import { AnimatedIcon } from '../components/AnimatedIcon';
import { Avatar } from '../components/Avatar';
import { Badge, StatusBadge, type Status } from '../components/Badge';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { Input } from '../components/Input';
import { ConfirmDialog, Modal } from '../components/Modal';
import { Skeleton } from '../components/Skeleton';
import { Spinner } from '../components/Spinner';
import { SuccessCheck } from '../components/SuccessCheck';
import { SegmentedControl, Tabs } from '../components/Tabs';
import { notify } from '../components/Toast';
import { Tooltip } from '../components/Tooltip';

const meta: Meta = { title: 'Components/Feedback & overlays' };
export default meta;

export const StatusBadges: StoryObj = {
  render: () => (
    <div className="flex max-w-[520px] flex-wrap gap-3">
      {(['all', 'active', 'inactive', 'deleted', 'pending', 'suspended', 'invite-sent', 'invite-expired', 'settled', 'rejected', 'cancelled'] as Status[]).map((s) => (
        <StatusBadge key={s} status={s} />
      ))}
      <Badge tone="brand" dot={false}>Business</Badge>
    </div>
  ),
};

function StatusChange() {
  const order: Status[] = ['invite-sent', 'active', 'suspended', 'deleted'];
  const [i, setI] = useState(0);
  return (
    <div className="flex items-center gap-4">
      <StatusBadge status={order[i % order.length]!} />
      <Button size="sm" variant="secondary" onClick={() => setI(i + 1)}>Change status</Button>
    </div>
  );
}
export const StatusCrossFade: StoryObj = { render: () => <StatusChange /> };

function Toasts() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => notify({ tone: 'success', title: 'Key copied', description: 'The secret key is in your clipboard.' })}>Success</Button>
      <Button variant="destructive" onClick={() => notify({ tone: 'error', title: 'Payment failed', description: 'The card was declined.' })}>Error</Button>
      <Button variant="secondary" onClick={() => notify({ tone: 'warning', title: 'Plan expires in 3 days' })}>Warning</Button>
      <Button variant="secondary" onClick={() => notify({ tone: 'info', title: 'User deleted', action: { label: 'Undo', onClick: () => notify({ tone: 'success', title: 'Restored' }) } })}>
        With undo
      </Button>
    </div>
  );
}
export const Toasts_: StoryObj = { name: 'Toasts', render: () => <Toasts /> };

function Modals() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="flex gap-3">
      <Button onClick={() => setOpen(true)}>Create new key</Button>
      <Button variant="destructive" onClick={() => setConfirm(true)}>Delete user</Button>
      <Modal
        open={open}
        onOpenChange={setOpen}
        icon={<Key />}
        title="Create New Key"
        description="Give the key a name so you can recognise it later."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Create key</Button>
          </>
        }
      >
        <Input label="Key name" placeholder="e.g. Production website" autoFocus />
      </Modal>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        destructive
        title="Delete user?"
        description="Annette Black will lose access immediately. This can't be undone."
        confirmLabel="Delete"
        onConfirm={() => new Promise((r) => setTimeout(r, 1200))}
      />
    </div>
  );
}
export const ModalsAndConfirm: StoryObj = { name: 'Modal & confirm', render: () => <Modals /> };

function Bell() {
  const [n, setN] = useState(3);
  return (
    <div className="flex items-center gap-6">
      <AnimatedIcon animation="shake" trigger={n}>
        <Notification size={28} />
      </AnimatedIcon>
      <AnimatedIcon animation="spin" trigger={n}>
        <Refresh2 size={28} />
      </AnimatedIcon>
      <AnimatedIcon animation="pop" trigger={n}>
        <Key size={28} variant={n % 2 ? 'Bold' : 'Outline'} />
      </AnimatedIcon>
      <AnimatedIcon animation="bounce">
        <Edit2 size={28} />
      </AnimatedIcon>
      <Button size="sm" variant="secondary" onClick={() => setN(n + 1)}>Trigger</Button>
      <span className="text-sm text-text-muted">(last icon animates on hover)</span>
    </div>
  );
}
export const IconAnimations: StoryObj = { render: () => <Bell /> };

export const TooltipsAndIconButtons: StoryObj = {
  render: () => (
    <div className="flex items-center gap-2">
      <IconButton label="Resend invite" icon={<Refresh2 />} />
      <IconButton label="Edit user" icon={<Edit2 />} />
      <IconButton label="Delete user" icon={<Trash />} tone="destructive" />
      <Tooltip content="Tooltips open after 300ms or on keyboard focus">
        <Button variant="link">Hover me</Button>
      </Tooltip>
    </div>
  ),
};

export const TabsAndSegments: StoryObj = {
  render: () => (
    <div className="flex w-[480px] flex-col gap-8">
      <SegmentedControl items={[{ value: 'business', label: 'Business' }, { value: 'technical', label: 'Technical' }]} />
      <SegmentedControl fullWidth items={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly · save 20%' }]} />
      <Tabs items={[{ value: 'existing', label: 'Existing account' }, { value: 'new', label: 'New account' }, { value: 'archived', label: 'Archived', disabled: true }]}>
        {(v) => <p className="text-md text-text-muted">Panel: {v}</p>}
      </Tabs>
    </div>
  ),
};

export const LoadingStates: StoryObj = {
  render: () => (
    <div className="flex w-[420px] flex-col gap-6">
      <div className="flex items-center gap-6 text-primary-600">
        <Spinner />
        <Spinner size={8} />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  ),
};

export const AvatarsAndSuccess: StoryObj = {
  name: 'Avatars & success',
  render: () => (
    <div className="flex items-center gap-6">
      <Avatar name="Yacine Fares" />
      <Avatar name="Annette Black" size={30} />
      <Avatar name="Cody Fisher" size={48} />
      <SuccessCheck />
      <SuccessCheck tone="error" />
    </div>
  ),
};
