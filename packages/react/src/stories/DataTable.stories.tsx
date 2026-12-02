import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { StatusBadge, type Status } from '../components/Badge';
import { DataTable, type Column, type SortState } from '../components/DataTable';
import { IconButton } from '../components/IconButton';
import { Edit2, Trash } from '../icons';

type Row = { id: string; name: string; email: string; status: Status };
const rows: Row[] = [
  { id: '1', name: 'Annette Black', email: 'debra.holt@example.com', status: 'active' },
  { id: '2', name: 'Savannah Nguyen', email: 'alma.lawson@example.com', status: 'invite-sent' },
  { id: '3', name: 'Cameron Williamson', email: 'michelle.rivera@example.com', status: 'invite-expired' },
  { id: '4', name: 'Cody Fisher', email: 'jackson.graham@example.com', status: 'suspended' },
];
const columns: Column<Row>[] = [
  { id: 'name', header: 'Full Name', cell: (r) => r.name, sortable: true },
  { id: 'email', header: 'Email', cell: (r) => r.email },
  { id: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
];

const meta: Meta<typeof DataTable> = { title: 'Dashboard/Data table', component: DataTable, tags: ['autodocs'], parameters: { miz: 'data-table', layout: 'padded' } };
export default meta;

function Demo({ loading, empty }: { loading?: boolean; empty?: boolean }) {
  const [sort, setSort] = useState<SortState>(null);
  const [sel, setSel] = useState<string[]>([]);
  const sorted = sort ? [...rows].sort((a, b) => a.name.localeCompare(b.name) * (sort.direction === 'asc' ? 1 : -1)) : rows;
  return (
    <DataTable
      caption="Team members"
      columns={columns}
      rows={empty ? [] : sorted}
      getRowId={(r) => r.id}
      loading={loading}
      sort={sort}
      onSortChange={setSort}
      selectable
      selectedIds={sel}
      onSelectionChange={setSel}
      rowActions={() => (
        <>
          <IconButton label="Edit user" icon={<Edit2 />} />
          <IconButton label="Delete user" icon={<Trash />} tone="destructive" />
        </>
      )}
    />
  );
}
export const Default: StoryObj<typeof DataTable> = { render: () => <Demo /> };
export const Loading: StoryObj<typeof DataTable> = { render: () => <Demo loading /> };
export const Empty: StoryObj<typeof DataTable> = { render: () => <Demo empty /> };
