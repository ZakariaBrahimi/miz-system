import type { Meta, StoryObj } from '@storybook/react-vite';
import { Switch } from '../components/Switch';

const meta: Meta<typeof Switch> = {
  title: 'Components/Forms/Switch',
  component: Switch,
  tags: ['autodocs'],
  parameters: { miz: 'switch' },
  args: { label: 'Enable QR payments', defaultChecked: true },
};
export default meta;
export const Playground: StoryObj<typeof Switch> = {};
export const Disabled: StoryObj<typeof Switch> = { args: { disabled: true, label: 'Disabled' } };
