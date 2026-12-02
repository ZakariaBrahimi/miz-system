import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AnimatedIcon } from '../components/AnimatedIcon';
import { Button } from '../components/Button';
import { Edit2, Key, Notification, Refresh2 } from '../icons';

const meta: Meta<typeof AnimatedIcon> = { title: 'Components/Feedback/Animated icon', component: AnimatedIcon, tags: ['autodocs'], parameters: { miz: 'animated-icon' } };
export default meta;
function Demo() {
  const [n, setN] = useState(0);
  return (
    <div className="flex items-center gap-6">
      <AnimatedIcon animation="shake" trigger={n}><Notification size={28} /></AnimatedIcon>
      <AnimatedIcon animation="spin" trigger={n}><Refresh2 size={28} /></AnimatedIcon>
      <AnimatedIcon animation="pop" trigger={n}><Key size={28} variant={n % 2 ? 'Bold' : 'Outline'} /></AnimatedIcon>
      <AnimatedIcon animation="bounce"><Edit2 size={28} /></AnimatedIcon>
      <Button size="sm" variant="secondary" onClick={() => setN(n + 1)}>Trigger</Button>
      <span className="text-sm text-text-muted">(last icon animates on hover)</span>
    </div>
  );
}
export const Presets: StoryObj<typeof AnimatedIcon> = { render: () => <Demo /> };
