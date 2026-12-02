import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../components/Button';
import { FilterBar } from '../components/FilterBar';
import { Select } from '../components/Select';

const meta: Meta<typeof FilterBar> = { title: 'Components/Forms/Filter bar', component: FilterBar, tags: ['autodocs'], parameters: { miz: 'filter-bar', layout: 'padded' } };
export default meta;

function Demo() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string>();
  return (
    <FilterBar
      search={q}
      onSearchChange={setQ}
      controls={<Select variant="toolbar" aria-label="Filter by" placeholder="Filter by" value={status ?? ''} onValueChange={setStatus} options={[{ value: 'active', label: 'Active' }, { value: 'pending', label: 'Pending' }]} />}
      activeFilters={status ? [{ id: 'status', label: `Status: ${status}` }] : []}
      onRemoveFilter={() => setStatus(undefined)}
      onClearAll={() => {
        setStatus(undefined);
        setQ('');
      }}
      action={<Button>Create New User</Button>}
    />
  );
}
export const Default: StoryObj<typeof FilterBar> = { render: () => <Demo /> };
