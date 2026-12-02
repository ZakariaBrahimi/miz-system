import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { ConfirmDialog, Modal } from '../components/Modal';
import { Key } from '../icons';

const meta: Meta<typeof Modal> = { title: 'Components/Overlays/Modal & confirm', component: Modal, tags: ['autodocs'], parameters: { miz: 'modal' } };
export default meta;

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Create new key</Button>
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
    </>
  );
}
export const Dialog: StoryObj<typeof Modal> = { render: () => <ModalDemo /> };

function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>Delete user</Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        destructive
        title="Delete user?"
        description="Annette Black will lose access immediately. This can't be undone."
        confirmLabel="Delete"
        onConfirm={() => new Promise((r) => setTimeout(r, 1200))}
      />
    </>
  );
}
export const Confirm: StoryObj<typeof Modal> = { render: () => <ConfirmDemo /> };
