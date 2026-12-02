import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../components/Button';
import { IconButton } from '../components/IconButton';
import { Add, ArrowRight, Edit2, Refresh2, Trash } from '../icons';

const meta: Meta<typeof Button> = {
  title: 'Components/Actions/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: { miz: 'button' },
  args: { children: 'Click here', variant: 'primary', size: 'md' },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'destructive', 'destructive-outline', 'success', 'success-outline', 'link', 'link-destructive'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Playground: Story = { args: { leadingIcon: <Add />, trailingIcon: <Add /> } };

export const AllVariants: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-6">
      {(['primary', 'secondary', 'link'] as const).map((v) => (
        <div key={v} className="flex flex-col items-start gap-4">
          <Button variant={v} leadingIcon={<Add />} trailingIcon={<Add />}>Click here</Button>
          <Button variant={v} leadingIcon={<Add />} trailingIcon={<Add />} disabled>Click here</Button>
          <Button variant={v === 'primary' ? 'destructive' : v === 'secondary' ? 'destructive-outline' : 'link-destructive'} leadingIcon={<Add />} trailingIcon={<Add />}>
            Click here
          </Button>
          {v !== 'link' && (
            <Button variant={v === 'primary' ? 'success' : 'success-outline'} leadingIcon={<Add />} trailingIcon={<Add />}>
              Click here
            </Button>
          )}
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg" trailingIcon={<ArrowRight />}>Confirm</Button>
    </div>
  ),
};

function SaveDemo() {
  const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle');
  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        loading={state === 'loading'}
        success={state === 'success'}
        onClick={() => {
          setState('loading');
          setTimeout(() => setState('success'), 1200);
          setTimeout(() => setState('idle'), 2600);
        }}
      >
        Save changes
      </Button>
      <p className="text-sm text-text-muted">Width stays fixed while loading (Figma collapsed it to 46px).</p>
    </div>
  );
}
export const LoadingAndSuccess: Story = { render: () => <SaveDemo /> };

export const IconButtons: Story = {
  parameters: { docs: { description: { story: 'Icon-only buttons always carry a tooltip and an accessible label (see the Icon button docs).' } } },
  render: () => (
    <div className="flex items-center gap-2">
      <IconButton label="Resend invite" icon={<Refresh2 />} />
      <IconButton label="Edit user" icon={<Edit2 />} />
      <IconButton label="Delete user" icon={<Trash />} tone="destructive" />
    </div>
  ),
};
