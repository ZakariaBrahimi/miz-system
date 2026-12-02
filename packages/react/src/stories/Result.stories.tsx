import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../components/Button';
import { SuccessCheck } from '../components/SuccessCheck';

const meta: Meta<typeof SuccessCheck> = { title: 'Components/Feedback/Success & failure', component: SuccessCheck, tags: ['autodocs'], parameters: { miz: 'result' }, args: { tone: 'success', size: 72 } };
export default meta;
export const Playground: StoryObj<typeof SuccessCheck> = {};
function Replay() {
  const [k, setK] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-6" key={k}>
        <SuccessCheck />
        <SuccessCheck tone="error" />
      </div>
      <Button size="sm" variant="secondary" onClick={() => setK(k + 1)}>Replay</Button>
    </div>
  );
}
export const Both: StoryObj<typeof SuccessCheck> = { render: () => <Replay /> };
