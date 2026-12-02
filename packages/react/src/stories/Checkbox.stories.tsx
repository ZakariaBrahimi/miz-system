import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Checkbox } from '../components/Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Forms/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  parameters: { miz: 'checkbox' },
  args: { label: 'View vTPE', description: 'Can see terminals and their status' },
};
export default meta;
export const Playground: StoryObj<typeof Checkbox> = {};

function Indeterminate() {
  const [v, setV] = useState<boolean | 'indeterminate'>('indeterminate');
  return <Checkbox label="Select all (indeterminate)" checked={v} onCheckedChange={setV} />;
}
export const States: StoryObj<typeof Checkbox> = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" defaultChecked />
      <Indeterminate />
      <Checkbox label="Disabled" disabled />
    </div>
  ),
};
