import type { Meta, StoryObj } from '@storybook/react-vite';
import { useCallback, useState } from 'react';
import { Button } from '../components/Button';
import { CommandPalette, useCommandShortcut } from '../components/CommandPalette';
import { demoNav } from './Dashboard.data';

const meta: Meta<typeof CommandPalette> = { title: 'Dashboard/Command palette', component: CommandPalette, tags: ['autodocs'], parameters: { miz: 'command-palette' } };
export default meta;
function Demo() {
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  useCommandShortcut(show);
  return (
    <>
      <Button variant="secondary" onClick={show}>Open (or press ⌘K / Ctrl+K)</Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={[
          ...demoNav.map((n) => ({ id: n.id, label: n.label, group: 'Pages', icon: n.icon({ variant: 'Outline', size: 16 }), onSelect: () => {} })),
          { id: 'new-user', label: 'Create new user', group: 'Actions', onSelect: () => {} },
        ]}
      />
    </>
  );
}
export const Default: StoryObj<typeof CommandPalette> = { render: () => <Demo /> };
