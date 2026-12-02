import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Sms, User } from '../icons';

const meta: Meta<typeof Input> = {
  title: 'Components/Forms/Text input',
  component: Input,
  tags: ['autodocs'],
  parameters: { miz: 'input' },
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
  const valid = /^\S+@\S+\.\S+$/.test(value);
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(valid ? undefined : 'Enter a valid email address.');
      }}
    >
      <Input label="Email" value={value} onChange={(e) => setValue(e.target.value)} error={error} success={!error && valid} placeholder="name@company.dz" />
      <Button type="submit">Submit (watch the shake)</Button>
    </form>
  );
}
export const ValidationShake: Story = { render: () => <ValidateDemo /> };
