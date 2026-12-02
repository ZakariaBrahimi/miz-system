import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../components/Button';
import { notify, Toaster } from '../components/Toast';

const meta: Meta<typeof Toaster> = { title: 'Components/Feedback/Toast', component: Toaster, tags: ['autodocs'], parameters: { miz: 'toast' } };
export default meta;
export const Tones: StoryObj<typeof Toaster> = {
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => notify({ tone: 'success', title: 'Key copied', description: 'The secret key is in your clipboard.' })}>Success</Button>
      <Button variant="destructive" onClick={() => notify({ tone: 'error', title: 'Payment failed', description: 'The card was declined.' })}>Error</Button>
      <Button variant="secondary" onClick={() => notify({ tone: 'warning', title: 'Plan expires in 3 days' })}>Warning</Button>
      <Button variant="secondary" onClick={() => notify({ tone: 'info', title: 'User deleted', action: { label: 'Undo', onClick: () => notify({ tone: 'success', title: 'Restored' }) } })}>
        With undo
      </Button>
    </div>
  ),
};
