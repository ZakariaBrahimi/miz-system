import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/Button';
import { Tooltip } from '../components/Tooltip';

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Overlays/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: { miz: 'tooltip' },
  args: { content: 'Opens after 300ms or on keyboard focus', side: 'top', children: <Button variant="secondary">Hover or focus me</Button> },
};
export default meta;
export const Playground: StoryObj<typeof Tooltip> = {};
