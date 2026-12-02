import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sms, User } from '../icons';
import { useState } from 'react';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Switch } from '../components/Switch';

const meta: Meta<typeof Input> = {
  title: 'Components/Inputs',
  component: Input,
  args: { label: 'Email', placeholder: 'name@company.dz' },
  decorators: [(S) => <div className="w-[361px]"><S /></div>],
};
export default meta;
type Story = StoryObj<typeof Input>;

export const Playground: Story = { args: { trailingIcon: <Sms />, helperText: 'We never share your email.' } };

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Input label="Default" placeholder="name" />
      <Input label="Icons" placeholder="name" leadingIcon={<User />} trailingIcon={<Sms />} />
      <Input label="Disabled" placeholder="name" disabled />
      <Input label="Error" defaultValue="name" error="This field is required." />
      <Input label="Success" defaultValue="ali@mizaniya.dz" success />
      <Input label="Password" type="password" defaultValue="secret-key" />
      <Input label="With counter" maxLength={40} showCount clearable defaultValue="Business name" />
    </div>
  ),
};

function ValidateDemo() {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string>();
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(/^\S+@\S+\.\S+$/.test(value) ? undefined : 'Enter a valid email address.');
      }}
    >
      <Input label="Email" value={value} onChange={(e) => setValue(e.target.value)} error={error} success={!error && /^\S+@\S+\.\S+$/.test(value)} placeholder="name@company.dz" />
      <Button type="submit">Submit (watch the shake)</Button>
    </form>
  );
}
export const ValidationShake: Story = { render: () => <ValidateDemo /> };

export const SelectField: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <Select label="Business type" placeholder="Choose a type" options={[{ value: 'retail', label: 'Retail' }, { value: 'services', label: 'Services' }, { value: 'online', label: 'Online shop' }]} />
      <div className="flex gap-3">
        <Select variant="toolbar" aria-label="Filter by" placeholder="Filter by" options={[{ value: 'active', label: 'Active' }, { value: 'pending', label: 'Pending' }, { value: 'archived', label: 'Archived' }]} />
        <Select variant="toolbar" aria-label="Sort by" placeholder="Sort by" options={[{ value: 'new', label: 'Newest' }, { value: 'old', label: 'Oldest' }]} />
      </div>
    </div>
  ),
};

function Toggles() {
  const [a, setA] = useState(true);
  const [b, setB] = useState<boolean | 'indeterminate'>('indeterminate');
  return (
    <div className="flex flex-col gap-5">
      <Switch label="Enable QR payments" checked={a} onCheckedChange={setA} />
      <Switch label="Disabled" disabled />
      <Checkbox label="View vTPE" description="Can see terminals and their status" defaultChecked />
      <Checkbox label="Indeterminate (click me)" checked={b} onCheckedChange={(v) => setB(v)} />
      <Checkbox label="Disabled" disabled />
    </div>
  );
}
export const SwitchAndCheckbox: Story = { name: 'Switch & checkbox', render: () => <Toggles /> };
