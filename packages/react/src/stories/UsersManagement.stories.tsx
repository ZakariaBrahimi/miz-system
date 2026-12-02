import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Bank,
  Briefcase,
  Code,
  ConvertCard,
  Edit2,
  Element3,
  Link2,
  Logout,
  Profile2User,
  ReceiptItem,
  Refresh2,
  ScanBarcode,
  Setting2,
  Trash,
  Wallet3,
} from '../icons';
import { useCallback, useMemo, useState } from 'react';
import { AppShell, PageHeader } from '../components/AppShell';
import { Badge, StatusBadge, type Status } from '../components/Badge';
import { Button } from '../components/Button';
import { CommandPalette, useCommandShortcut } from '../components/CommandPalette';
import { DataTable, type Column, type SortState } from '../components/DataTable';
import { EmptyState } from '../components/EmptyState';
import { FilterBar } from '../components/FilterBar';
import { IconButton } from '../components/IconButton';
import { ConfirmDialog } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { PlanCard } from '../components/PlanCard';
import { Select } from '../components/Select';
import { Sidebar, type NavItem } from '../components/Sidebar';
import { SegmentedControl } from '../components/Tabs';
import { notify } from '../components/Toast';
import { TopBar } from '../components/TopBar';

/*
 * Rebuild of Figma "Users Management" (partner › New Version, node 8379:331675) using only
 * @miz/react components, with all agreed improvements (sorting, bulk select, confirm + undo,
 * skeleton loading, command palette, collapsible sidebar, mobile cards).
 */
const meta: Meta = { title: 'Pages/Users Management', parameters: { layout: 'fullscreen' } };
export default meta;

type User = { id: string; name: string; role: 'Business' | 'Technical'; email: string; status: Status };

const seed: User[] = [
  ['Annette Black', 'Business', 'debra.holt@example.com', 'active'],
  ['Savannah Nguyen', 'Technical', 'alma.lawson@example.com', 'invite-sent'],
  ['Cameron Williamson', 'Business', 'michelle.rivera@example.com', 'invite-expired'],
  ['Kathryn Murphy', 'Technical', 'felicia.reid@example.com', 'invite-expired'],
  ['Brooklyn Simmons', 'Business', 'debbie.baker@example.com', 'active'],
  ['Cody Fisher', 'Business', 'jackson.graham@example.com', 'suspended'],
  ['Theresa Webb', 'Technical', 'georgia.young@example.com', 'invite-sent'],
  ['Floyd Miles', 'Business', 'dolores.chambers@example.com', 'invite-expired'],
  ['Ralph Edwards', 'Technical', 'bill.sanders@example.com', 'invite-expired'],
  ['Jenny Wilson', 'Business', 'tim.jennings@example.com', 'active'],
  ['Guy Hawkins', 'Technical', 'nevaeh.simmons@example.com', 'active'],
  ['Esther Howard', 'Business', 'sara.cruz@example.com', 'suspended'],
].map(([name, role, email, status], i) => ({ id: String(i + 1), name, role, email, status }) as User);

const nav: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: (p) => <Element3 {...p} /> },
  { id: 'transactions', label: 'Transactions', icon: (p) => <ReceiptItem {...p} /> },
  {
    id: 'vtpe',
    label: 'V-TPE',
    icon: (p) => <ScanBarcode {...p} />,
    children: [
      { id: 'vtpe-static', label: 'Static QR Code' },
      { id: 'vtpe-dynamic', label: 'Dynamic QR Codes' },
      { id: 'vtpe-payments', label: 'Payments' },
      { id: 'vtpe-settlements', label: 'Settlements' },
    ],
  },
  { id: 'links', label: 'Payment Links', icon: (p) => <Link2 {...p} /> },
  { id: 'banks', label: 'Bank accounts', icon: (p) => <Bank {...p} /> },
  { id: 'users', label: 'Users Management', icon: (p) => <Profile2User {...p} /> },
  { id: 'withdrawals', label: 'Withdrawals', icon: (p) => <ConvertCard {...p} /> },
  { id: 'connected', label: 'Connected Accounts', icon: (p) => <Wallet3 {...p} /> },
];

function Page({ loading = false, empty = false }: { loading?: boolean; empty?: boolean }) {
  const [users, setUsers] = useState(empty ? [] : seed);
  const [active, setActive] = useState('users');
  const [collapsed, setCollapsed] = useState(false);
  const [workspace, setWorkspace] = useState('business');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>();
  const [sort, setSort] = useState<SortState>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<User | null>(null);
  const [palette, setPalette] = useState(false);
  const openPalette = useCallback(() => setPalette(true), []);
  useCommandShortcut(openPalette);
  const pageSize = 9;

  const filtered = useMemo(() => {
    let r = users.filter((u) => (!search || `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase())) && (!status || u.status === status));
    if (sort) {
      const key = sort.id as keyof User;
      r = [...r].sort((a, b) => String(a[key]).localeCompare(String(b[key])) * (sort.direction === 'asc' ? 1 : -1));
    }
    return r;
  }, [users, search, status, sort]);
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns: Column<User>[] = [
    { id: 'name', header: 'Full Name', cell: (u) => u.name, sortable: true },
    {
      id: 'role',
      header: 'Role',
      sortable: true,
      cell: (u) => (
        <Badge tone="neutral" dot={false} icon={u.role === 'Business' ? <Briefcase size={14} className="text-primary-500" /> : <Code size={14} className="text-success-500" />} className="bg-bg-subtle text-text-default">
          {u.role}
        </Badge>
      ),
    },
    { id: 'email', header: 'Email', cell: (u) => u.email, sortable: true },
    { id: 'status', header: 'Status', cell: (u) => <StatusBadge status={u.status} />, sortable: true },
  ];

  const remove = (u: User) => {
    setUsers((list) => list.filter((x) => x.id !== u.id));
    notify({
      tone: 'success',
      title: `${u.name} was deleted`,
      action: { label: 'Undo', onClick: () => setUsers((list) => [...list, u].sort((a, b) => Number(a.id) - Number(b.id))) },
    });
  };

  return (
    <AppShell
      topBar={
        <TopBar
          user={{ name: 'Yacine Fares hierd', role: 'admin' }}
          balance={540893.1}
          notifications={12}
          onToggleSidebar={() => setCollapsed((c) => !c)}
          onSearch={openPalette}
          onHelp={() => {}}
          onLanguage={() => {}}
          userMenu={[
            { label: 'Settings', icon: <Setting2 />, onSelect: () => {} },
            { label: 'Log out', icon: <Logout />, destructive: true, onSelect: () => {} },
          ]}
        />
      }
      sidebar={
        <Sidebar
          className="hidden md:flex"
          items={nav}
          activeId={active}
          onNavigate={setActive}
          collapsed={collapsed}
          header={
            <SegmentedControl
              fullWidth
              size="sm"
              value={workspace}
              onValueChange={setWorkspace}
              items={[
                { value: 'business', label: 'Business', icon: <Briefcase /> },
                { value: 'technical', label: 'Technical', icon: <Code /> },
              ]}
            />
          }
          footer={<PlanCard />}
        />
      }
    >
      <div className="mx-auto flex max-w-[1116px] flex-col gap-6">
        <PageHeader title="Users Management" description="Add new people to your team to help you with your management" />
        <FilterBar
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          controls={
            <>
              <Select
                variant="toolbar"
                aria-label="Filter by status"
                placeholder="Filter by"
                value={status ?? ''}
                onValueChange={(v) => {
                  setStatus(v);
                  setPage(1);
                }}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'invite-sent', label: 'Invite Sent' },
                  { value: 'invite-expired', label: 'Invite Expired' },
                  { value: 'suspended', label: 'Suspended' },
                ]}
              />
              <Select
                variant="toolbar"
                aria-label="Sort by"
                placeholder="Sort by"
                value={sort ? `${sort.id}:${sort.direction}` : ''}
                onValueChange={(v) => {
                  const [id, direction] = v.split(':') as [string, 'asc' | 'desc'];
                  setSort({ id, direction });
                }}
                options={[
                  { value: 'name:asc', label: 'Name A–Z' },
                  { value: 'name:desc', label: 'Name Z–A' },
                  { value: 'status:asc', label: 'Status' },
                ]}
              />
            </>
          }
          activeFilters={status ? [{ id: 'status', label: `Status: ${status.replace('-', ' ')}` }] : []}
          onRemoveFilter={() => setStatus(undefined)}
          onClearAll={() => {
            setStatus(undefined);
            setSearch('');
          }}
          action={
            <div className="flex gap-3">
              {selected.length > 0 && (
                <Button variant="destructive-outline" leadingIcon={<Trash />} onClick={() => { setUsers((l) => l.filter((u) => !selected.includes(u.id))); notify({ tone: 'success', title: `${selected.length} users deleted` }); setSelected([]); }}>
                  Delete {selected.length}
                </Button>
              )}
              <Button size="md" className="min-w-[168px]">Create New User</Button>
            </div>
          }
        />
        <DataTable
          caption="Team members"
          columns={columns}
          rows={rows}
          getRowId={(u) => u.id}
          loading={loading}
          sort={sort}
          onSortChange={setSort}
          selectable
          selectedIds={selected}
          onSelectionChange={setSelected}
          rowActions={(u) => (
            <>
              <IconButton label={u.status.startsWith('invite') ? 'Resend invite' : 'Invite already accepted'} icon={<Refresh2 />} disabled={!u.status.startsWith('invite')} onClick={() => notify({ tone: 'success', title: `Invite re-sent to ${u.email}` })} />
              <IconButton label="Edit user" icon={<Edit2 />} />
              <IconButton label="Delete user" icon={<Trash />} tone="destructive" onClick={() => setToDelete(u)} />
            </>
          )}
          empty={<EmptyState icon={<Profile2User />} title="No team members yet" description="Invite people to help you manage payments, terminals and settlements." action={<Button>Create New User</Button>} />}
        />
        {!loading && filtered.length > 0 && <Pagination page={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} />}
      </div>
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(o) => !o && setToDelete(null)}
        destructive
        title="Delete user?"
        description={toDelete ? `${toDelete.name} will lose access to the dashboard immediately.` : undefined}
        confirmLabel="Delete user"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 700));
          if (toDelete) remove(toDelete);
        }}
      />
      <CommandPalette
        open={palette}
        onOpenChange={setPalette}
        items={[
          ...nav.map((n) => ({ id: n.id, label: n.label, group: 'Pages', icon: n.icon({ variant: 'Outline', size: 16 }), onSelect: () => setActive(n.id) })),
          { id: 'new-user', label: 'Create new user', group: 'Actions', onSelect: () => {} },
          { id: 'new-key', label: 'Create new API key', group: 'Actions', onSelect: () => {} },
        ]}
      />
    </AppShell>
  );
}

export const Default: StoryObj = { render: () => <Page /> };
export const Loading: StoryObj = { render: () => <Page loading /> };
export const Empty: StoryObj = { render: () => <Page empty /> };
