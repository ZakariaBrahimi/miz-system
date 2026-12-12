import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';
import { InlineAlert, MiniStat, RemainingChip, RoleChip, SecretKey } from '../components/AccessBits';
import { LatestTransactions, TopQrCodes } from '../components/ActivityList';
import { PageHeader } from '../components/AppShell';
import { Badge, StatusBadge } from '../components/Badge';
import { BalanceCard } from '../components/BalanceCard';
import { BarChart } from '../components/BarChart';
import { DataTable, type Column } from '../components/DataTable';
import { DateRangePicker } from '../components/DateRangePicker';
import { DetailHero, HeroButton } from '../components/DetailHero';
import { ExportMenu } from '../components/ExportMenu';
import { FilterBar } from '../components/FilterBar';
import { FilterDropdown } from '../components/FilterDropdown';
import { PageState } from '../components/Illustration';
import { ConfirmDialog, Modal } from '../components/Modal';
import { MoreMenu } from '../components/MoreMenu';
import { Pagination } from '../components/Pagination';
import { BillingToggle, CurrentPlanCard, PricingCard, QuotaMeter, UsageCard } from '../components/PlanBilling';
import { QrCode, QrShareCard } from '../components/QrCode';
import { CopyableId, RowActions } from '../components/RowActions';
import { Select } from '../components/Select';
import { StatCard } from '../components/StatCard';
import { Tabs } from '../components/Tabs';
import { notify } from '../components/Toast';
import { PayoutDestination } from '../components/TransactionTags';
import {
  Add,
  ArrowSwapHorizontal,
  Box,
  Calendar,
  CardPos,
  Chart,
  CloseCircle,
  Crown1,
  DocumentDownload,
  Edit2,
  Eye,
  Flash,
  Award,
  Key,
  Link2,
  Lock1,
  Monitor,
  MoneyRecive,
  MoneySend,
  Receipt2,
  Refresh2,
  Scan,
  ScanBarcode,
  Sms,
  TickCircle,
  Timer1,
  Trash,
  UserAdd,
  Wallet3,
  Warning2,
  Calendar as CalendarIcon,
  CloseCircle as Cancel,
} from '../icons';
import { apiKeys, invoices, latest, paymentLinks, receivedPerDay, topQr, users, vtpes, withdrawals, type ApiKeyRow, type InvoiceRow, type PaymentLinkRow, type UserRow, type VtpeRow, type WithdrawalRow } from './NewVersionSections.data';
import { Shell, primaryBtn } from './PartnerShell';

/*
 * The remaining partner "🚀 New Version" sections, built from @miz/react components:
 * Users Management (8379:330741), V-TPE Management (8625:130050) + V-TPE overview (8951:227634),
 * Static QR code (8996:415697), Payment links (8494:172748 / 8761:144781), Withdrawals
 * (8530:580265), API keys (8274:305534) and Plan & billing v2 (9078:207151 / 9080:210523).
 */
const meta: Meta = { title: 'Partner new version/Sections', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

const PAGE = 'mx-auto flex max-w-[1116px] flex-col gap-5';
const iconOnly = 'focus-ring inline-flex size-8 items-center justify-center rounded-md border border-border-default bg-bg-canvas text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40';
const count = { maximumFractionDigits: 0 } as const;
const da = (n: number) => `${n.toLocaleString('en-US', { minimumFractionDigits: 2 })} DA`;

/* ------------------------------------------------------------------ Users */
function UsersPage() {
  const [rows, setRows] = useState(users);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [role, setRole] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<UserRow | null>(null);
  const visible = rows.filter(
    (u) => (!q || `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase())) && (!status || status === 'all' || u.status === status) && (role === 'all' || u.role === role),
  );
  const columns: Column<UserRow>[] = [
    { id: 'name', header: 'Full Name', cell: (u) => <span className="font-medium text-gray-900">{u.name}</span> },
    { id: 'role', header: 'Role', cell: (u) => <RoleChip role={u.role} /> },
    { id: 'email', header: 'Email', cell: (u) => u.email, hideOnMobile: true },
    { id: 'access', header: 'V-TPE access', cell: (u) => u.access, hideOnMobile: true },
    { id: 'status', header: 'Status', cell: (u) => <StatusBadge status={u.status} dot={false} /> },
  ];
  return (
    <Shell active="users">
      <div className={PAGE}>
        <PageHeader
          title="Users Management"
          description="Add new people to your team to help you with your management"
          actions={
            <button type="button" className={primaryBtn}>
              <UserAdd />
              Create New User
            </button>
          }
        />
        <FilterBar
          search={q}
          onSearchChange={setQ}
          searchPlaceholder="Search by name or email"
          controls={
            <>
              <FilterDropdown
                value={status}
                onValueChange={setStatus}
                options={[
                  { value: 'all', label: 'All', tone: 'brand' },
                  { value: 'active', label: 'Active', tone: 'success' },
                  { value: 'suspended', label: 'Suspended', tone: 'yellow' },
                  { value: 'invite-expired', label: 'Invite Expired', tone: 'error' },
                  { value: 'invite-sent', label: 'Invite Sent', tone: 'neutral' },
                ]}
              />
              <Select
                aria-label="Role"
                value={role}
                onValueChange={setRole}
                variant="toolbar"
                options={[
                  { value: 'all', label: 'All roles' },
                  { value: 'business', label: 'Business' },
                  { value: 'technical', label: 'Technical' },
                ]}
              />
            </>
          }
        />
        <DataTable
          columns={columns}
          rows={visible}
          getRowId={(u) => u.id}
          caption="Team members"
          mobileTitle={(u) => u.name}
          empty={<PageState size="inline" illustration={q ? 'search' : 'users'} title={q ? 'No matching users' : 'No users yet'} description={q ? `Nothing matches “${q}”. Try a name or an email.` : 'Invite your team to help you manage payments.'} />}
          rowActions={(u) => (
            <MoreMenu
              label={`Actions for ${u.name}`}
              items={[
                { label: 'View details', icon: <Eye />, onSelect: () => {} },
                { label: 'Edit access', icon: <Edit2 />, onSelect: () => {} },
                { label: 'Re-send invite', icon: <Sms />, disabled: u.status === 'active', hint: 'Already joined', onSelect: () => notify({ title: 'Invitation sent', description: `We emailed ${u.email} a new invite link.`, tone: 'success' }) },
                { label: u.status === 'suspended' ? 'Reactivate access' : 'Suspend access', icon: <Lock1 />, onSelect: () => setRows((l) => l.map((x) => (x.id === u.id ? { ...x, status: x.status === 'suspended' ? 'active' : 'suspended' } : x))) },
                'separator',
                { label: 'Delete user', icon: <Trash />, destructive: true, onSelect: () => setToDelete(u) },
              ]}
            />
          )}
        />
        <Pagination page={page} pageSize={9} total={24} onPageChange={setPage} />
      </div>
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        destructive
        title={`Delete ${toDelete?.name ?? 'user'}?`}
        description="They lose access to this business right away. Payments they handled stay in your history."
        confirmLabel="Delete user"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 700));
          setRows((l) => l.filter((x) => x.id !== toDelete?.id));
          notify({ title: 'User deleted', tone: 'success' });
        }}
      />
    </Shell>
  );
}
export const Users: Story = { render: () => <UsersPage /> };

/* ------------------------------------------------------------------ V-TPE management */
function VtpeManagementPage() {
  const [rows, setRows] = useState(vtpes);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const visible = rows.filter((v) => (!q || v.label.toLowerCase().includes(q.toLowerCase())) && (!status || status === 'all' || (status === 'active') === v.active));
  const columns: Column<VtpeRow>[] = [
    { id: 'label', header: 'Label', cell: (v) => <span className="font-medium text-gray-900">{v.label}</span> },
    { id: 'category', header: 'Category', cell: (v) => v.category, hideOnMobile: true },
    { id: 'payout', header: 'Payout To', cell: (v) => <PayoutDestination destination={v.payout} className="text-[12px]" />, hideOnMobile: true },
    {
      id: 'qr',
      header: 'QR Codes',
      cell: (v) => (
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          {v.qrUsed}/{v.qrLimit}
          {v.remaining !== undefined && <RemainingChip count={v.remaining} />}
        </span>
      ),
    },
    { id: 'created', header: 'Created at', cell: (v) => v.created, hideOnMobile: true },
    { id: 'status', header: 'Status', cell: (v) => (v.active ? <StatusBadge status="active" /> : <Badge tone="neutral">Disabled</Badge>) },
  ];
  return (
    <Shell active="vtpe-management">
      <div className={PAGE}>
        <PageHeader
          title="V-TPE Management"
          description="Create and manage multiple payment terminals for your stores"
          actions={
            <>
              <DateRangePicker />
              <button type="button" className={primaryBtn}>
                <Add />
                Create New V-TPE
              </button>
            </>
          }
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard color="primary" icon={<Monitor />} label="Active terminals" value={17} format={count} unit={null} trend={{ direction: 'up', value: '+ 21%' }} />
          <StatCard color="blue" icon={<MoneyRecive />} label="Payment volume" value={2842500} format={{ maximumFractionDigits: 0 }} trend={{ direction: 'down', value: '- 21%' }} />
          <StatCard color="orange" icon={<Timer1 />} label="Pending setup" value={5} format={count} unit={null} trend={{ direction: 'up', value: '+ 21%' }} />
          <StatCard color="purple" icon={<CloseCircle />} label="Disabled" value={5} format={count} unit={null} trend={{ direction: 'down', value: '- 21%' }} />
        </div>
        <FilterBar
          search={q}
          onSearchChange={setQ}
          searchPlaceholder="Search by label"
          controls={
            <FilterDropdown
              value={status}
              onValueChange={setStatus}
              options={[
                { value: 'all', label: 'All', tone: 'brand' },
                { value: 'active', label: 'Active', tone: 'success' },
                { value: 'disabled', label: 'Disabled', tone: 'neutral' },
              ]}
            />
          }
          action={
            <ExportMenu
              title="V-TPE terminals"
              rows={visible}
              columns={[
                { header: 'Label', value: (v) => v.label },
                { header: 'Category', value: (v) => v.category },
                { header: 'Payout to', value: (v) => (v.payout === 'bank-account' ? 'Bank account' : 'My balance') },
                { header: 'QR codes', value: (v) => `${v.qrUsed}/${v.qrLimit}` },
                { header: 'Created at', value: (v) => v.created },
                { header: 'Status', value: (v) => (v.active ? 'Active' : 'Disabled') },
              ]}
            />
          }
        />
        <DataTable
          columns={columns}
          rows={visible}
          getRowId={(v) => v.id}
          caption="V-TPE terminals"
          mobileTitle={(v) => v.label}
          empty={<PageState size="inline" illustration="qr" title="No V-TPE found" description="Create a terminal to start accepting QR payments." />}
          rowActions={(v) => (
            <RowActions
              itemLabel={v.label}
              onView={() => {}}
              onEdit={() => {}}
              onDelete={() => setRows((l) => l.filter((x) => x.id !== v.id))}
              enabled={v.active}
              onToggle={(next) => setRows((l) => l.map((x) => (x.id === v.id ? { ...x, active: next } : x)))}
            />
          )}
        />
        <Pagination page={page} pageSize={8} total={24} onPageChange={setPage} />
      </div>
    </Shell>
  );
}
export const VtpeManagement: Story = { name: 'V-TPE management', render: () => <VtpeManagementPage /> };

/* ------------------------------------------------------------------ V-TPE overview */
function VtpeDetailPage() {
  const [tab, setTab] = useState('overview');
  return (
    <Shell active="vtpe-management">
      <div className={PAGE}>
        <DetailHero
          onBack={() => {}}
          breadcrumb={[{ label: 'My first V-TPE' }]}
          status={{ label: 'Active', tone: 'success' }}
          title="My first V-TPE"
          subtitle="Main shop counter and the two cashier desks"
          actions={
            <>
              <HeroButton icon={<Edit2 />}>Edit</HeroButton>
              <HeroButton tone="danger">Disable</HeroButton>
            </>
          }
          facts={[
            { icon: <Scan />, label: 'Total QR Codes', value: '10' },
            { icon: <CardPos />, label: 'Payout To', value: 'SALAM Bank Account' },
            { icon: <CalendarIcon />, label: 'Created at', value: '12/12/2025 at 13:13:13' },
          ]}
        />
        <Tabs
          value={tab}
          onValueChange={setTab}
          fullWidth
          items={[
            { value: 'overview', label: 'Overview' },
            { value: 'qr', label: 'QR Codes List' },
            { value: 'transactions', label: 'Transactions' },
          ]}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard color="primary" icon={<Receipt2 />} label="Transactions" value={1248} format={{ maximumFractionDigits: 0 }} unit={null} trend={{ direction: 'up', value: '+ 21%' }} />
          <StatCard color="green" icon={<TickCircle />} label="Successful" value={1232} format={{ maximumFractionDigits: 0 }} unit={null} trend={{ direction: 'down', value: '- 21%' }} />
          <StatCard color="red" icon={<CloseCircle />} label="Failed" value={16} format={count} unit={null} trend={{ direction: 'up', value: '+ 21%' }} />
          <StatCard color="blue" icon={<MoneyRecive />} label="Total received" value={125750} trend={{ direction: 'down', value: '- 21%' }} />
          <StatCard color="purple" icon={<Wallet3 />} label="Average payment" value={2278} format={count} trend={{ direction: 'down', value: '- 21%' }} />
        </div>
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <LatestTransactions rows={latest} onSeeAll={() => setTab('transactions')} onRowClick={() => {}} />
          <TopQrCodes rows={topQr} more="+ 1 more QR code" total="125,750.00 DA" onSeeAll={() => setTab('qr')} />
        </div>
      </div>
    </Shell>
  );
}
export const VtpeDetail: Story = { name: 'V-TPE overview', render: () => <VtpeDetailPage /> };

/* ------------------------------------------------------------------ Static QR code */
function QrDetailPage() {
  const [tab, setTab] = useState('overview');
  const url = 'https://pay.mizaniya.dz/l/link-x4f2';
  const total = receivedPerDay.reduce((s, d) => s + d.value, 0);
  const best = receivedPerDay.reduce((b, d) => (d.value > b.value ? d : b));
  return (
    <Shell active="vtpe-qr">
      <div className={PAGE}>
        <DetailHero
          onBack={() => {}}
          breadcrumb={[{ label: 'My first V-TPE', onClick: () => {} }, { label: 'QR Codes' }]}
          status={{ label: 'Active', tone: 'success' }}
          leading={
            <span className="hidden rounded-md bg-white p-1 sm:block">
              <QrCode value={url} size={40} logo={false} label="QR code thumbnail" />
            </span>
          }
          title="Cashier desk 1"
          tag="Static"
          subtitle="Main shop counter and the two cashier desks"
          actions={
            <>
              <HeroButton icon={<Edit2 />}>Edit</HeroButton>
              <HeroButton tone="danger">Disable</HeroButton>
            </>
          }
          facts={[
            { icon: <CalendarIcon />, label: 'Created at', value: '12/12/2025 at 13:13:13' },
            { icon: <ScanBarcode />, label: 'V-TPE', value: 'Boutique Hydra' },
            { icon: <Receipt2 />, label: 'Total payments', value: '540,893.10 DZD' },
            { icon: <Link2 />, label: 'QR code link', value: <CopyableId value="pay.mizaniya.dz/q/HQ7K2M" textClassName="text-[14px] font-medium text-white" className="[&_button]:text-white/80" /> },
            { icon: <Key />, label: 'QR code key', value: <CopyableId value="3453000000034532" truncate={4} textClassName="text-[14px] font-medium text-white" className="[&_button]:text-white/80" /> },
            { icon: <ArrowSwapHorizontal />, label: 'Redirect URL', value: 'Not set' },
          ]}
        />
        <Tabs
          value={tab}
          onValueChange={setTab}
          items={[
            { value: 'overview', label: 'Overview' },
            { value: 'transactions', label: 'Transactions' },
            { value: 'amounts', label: 'Custom amounts' },
          ]}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard color="primary" icon={<Receipt2 />} label="Payments" value={17} format={count} unit={null} trend={{ direction: 'up', value: '+ 21%' }} />
          <StatCard color="green" icon={<TickCircle />} label="Successful" value={12} format={count} unit={null} trend={{ direction: 'up', value: '+ 21%' }} />
          <StatCard color="orange" icon={<Warning2 />} label="Failed" value={5} format={count} unit={null} trend={{ direction: 'up', value: '+ 21%' }} />
          <StatCard color="blue" icon={<MoneyRecive />} label="Total received" value={2842500} format={count} trend={{ direction: 'up', value: '+ 21%' }} />
          <StatCard color="purple" icon={<Wallet3 />} label="Average payment" value={167206} format={count} trend={{ direction: 'down', value: '- 4%' }} />
        </div>
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_380px]">
          <section className="flex flex-col gap-4 rounded-2xl border border-border-default bg-bg-canvas p-5 leading-normal" aria-label="Received per day">
            <div>
              <h2 className="text-[18px] font-semibold text-gray-900">Received per day</h2>
              <p className="text-[13px] text-gray-500">Last 7 days · successful payments only</p>
            </div>
            <p className="flex flex-wrap items-center gap-3">
              <span className="text-[24px] font-semibold text-gray-900">{total.toLocaleString('en-US')} DA</span>
              <span className="rounded-full bg-secondary-100 px-2.5 py-1 text-[12px] font-medium text-secondary-800">
                Best day {best.label} · {best.value.toLocaleString('en-US')} DA
              </span>
            </p>
            <BarChart data={receivedPerDay} label="Received per day, last 7 days" />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-default pt-3 text-[13px]">
              <span className="text-gray-500">3 failed payments are not counted.</span>
              <button type="button" className="focus-ring rounded font-medium text-primary-600 hover:text-primary-700" onClick={() => setTab('transactions')}>
                See transactions
              </button>
            </div>
          </section>
          <QrShareCard url={url} filename="cashier-desk-1" />
        </div>
      </div>
    </Shell>
  );
}
export const StaticQrCode: Story = { name: 'Static QR code', render: () => <QrDetailPage /> };

/* ------------------------------------------------------------------ Payment links */
const linkStatus: Record<PaymentLinkRow['status'], { label: string; tone: 'success' | 'brand' | 'neutral' }> = {
  active: { label: 'Active', tone: 'brand' },
  paid: { label: 'Paid', tone: 'success' },
  expired: { label: 'Expired', tone: 'neutral' },
};

function PaymentLinksPage({ empty = false }: { empty?: boolean }) {
  const [rows, setRows] = useState(empty ? [] : paymentLinks);
  const [created, setCreated] = useState<string | null>(null);
  const create = () => {
    const id = `link-${Math.random().toString(36).slice(2, 6)}`;
    setRows((l) => [{ id, title: 'New payment link', amount: 5_000, created: '12/12/2025', paid: 0, status: 'active' }, ...l]);
    setCreated(`https://pay.mizaniya.dz/l/${id}`);
  };
  const columns: Column<PaymentLinkRow>[] = [
    { id: 'title', header: 'Title', cell: (r) => <span className="font-medium text-gray-900">{r.title}</span> },
    { id: 'link', header: 'Link', cell: (r) => <CopyableId value={`pay.mizaniya.dz/l/${r.id}`} textClassName="text-[12px] text-gray-700" />, hideOnMobile: true },
    { id: 'amount', header: 'Amount', cell: (r) => <span className="font-semibold">{da(r.amount)}</span>, align: 'end' },
    { id: 'paid', header: 'Payments', cell: (r) => r.paid, align: 'end', hideOnMobile: true },
    { id: 'created', header: 'Created at', cell: (r) => r.created, hideOnMobile: true },
    { id: 'status', header: 'Status', cell: (r) => <Badge tone={linkStatus[r.status].tone}>{linkStatus[r.status].label}</Badge> },
  ];
  return (
    <Shell active="links">
      {rows.length === 0 ? (
        <PageState
          illustration="link"
          title="Start collecting payments online"
          description="Generate secure payment links, share them with customers, track payment status, and manage collections from one place."
          action={
            <button type="button" className={primaryBtn} onClick={create}>
              <Add />
              Create your first payment link
            </button>
          }
        />
      ) : (
        <div className={PAGE}>
          <PageHeader
            title="Payment links"
            description="Share a link, get paid by card or Mizaniya Pay, and follow every payment."
            actions={
              <>
                <ExportMenu
                  title="Payment links"
                  rows={rows}
                  columns={[
                    { header: 'Title', value: (r) => r.title },
                    { header: 'Link', value: (r) => `https://pay.mizaniya.dz/l/${r.id}` },
                    { header: 'Amount (DA)', value: (r) => r.amount, align: 'end' },
                    { header: 'Payments', value: (r) => r.paid, align: 'end' },
                    { header: 'Status', value: (r) => r.status },
                  ]}
                />
                <button type="button" className={primaryBtn} onClick={create}>
                  <Add />
                  Generate Payment Link
                </button>
              </>
            }
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard color="primary" icon={<Link2 />} label="Total links" value={rows.length} format={count} unit={null} trend={{ direction: 'up', value: '+ 21%' }} />
            <StatCard color="blue" icon={<MoneyRecive />} label="Collected" value={2_394_300} trend={{ direction: 'up', value: '+ 12%' }} />
            <StatCard color="green" icon={<Chart />} label="Success rate" value="94.2%" unit={null} trend={{ direction: 'up', value: '+ 2%' }} />
            <StatCard color="red" icon={<Receipt2 />} label="Paid links" value={rows.filter((r) => r.status === 'paid').length} format={count} unit={null} trend={{ direction: 'down', value: '- 21%' }} />
          </div>
          <DataTable
            columns={columns}
            rows={rows}
            getRowId={(r) => r.id}
            caption="Payment links"
            mobileTitle={(r) => r.title}
            rowActions={(r) => (
              <MoreMenu
                label={`Actions for ${r.title}`}
                items={[
                  { label: 'Share link', icon: <Link2 />, onSelect: () => setCreated(`https://pay.mizaniya.dz/l/${r.id}`) },
                  { label: 'Edit', icon: <Edit2 />, onSelect: () => {}, disabled: r.status !== 'active', hint: 'Only active links can change' },
                  'separator',
                  { label: 'Delete link', icon: <Trash />, destructive: true, onSelect: () => setRows((l) => l.filter((x) => x.id !== r.id)) },
                ]}
              />
            )}
          />
        </div>
      )}
      <Modal open={!!created} onOpenChange={(o) => !o && setCreated(null)} title="Payment link created" description="Your payment link is ready to be shared with customers." icon={<TickCircle />} iconTone="success">
        {created && <QrShareCard url={created} title="Payment link" description="Copy it, email it, or print the QR." className="border-0 p-0" />}
      </Modal>
    </Shell>
  );
}
export const PaymentLinks: Story = { name: 'Payment links', render: () => <PaymentLinksPage /> };
export const PaymentLinksEmpty: Story = { name: 'Payment links · empty', render: () => <PaymentLinksPage empty /> };

/* ------------------------------------------------------------------ Withdrawals */
function WithdrawalsPage() {
  const [rows, setRows] = useState(withdrawals);
  const [q, setQ] = useState('');
  const [toCancel, setToCancel] = useState<WithdrawalRow | null>(null);
  const visible = rows.filter((r) => !q || r.id.includes(q));
  const columns: Column<WithdrawalRow>[] = [
    { id: 'id', header: 'ID', cell: (r) => <CopyableId value={r.id} truncate={5} textClassName="text-[12px] text-gray-900" /> },
    { id: 'date', header: 'Date & Time', cell: (r) => <span className="whitespace-nowrap">{r.date}</span>, hideOnMobile: true },
    { id: 'req', header: 'Requested Amount', cell: (r) => da(r.requested), align: 'end' },
    { id: 'rec', header: 'Received Amount', cell: (r) => (r.received ? da(r.received) : '—'), align: 'end', hideOnMobile: true },
    { id: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} dot={false} /> },
  ];
  return (
    <Shell active="withdrawals">
      <div className={PAGE}>
        <PageHeader title="Withdrawals" description="Request withdrawals from your balance and track their status as they are processed by the Mizaniya team." />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[440px_1fr]">
          <BalanceCard
            amount={540893.1}
            note="Requests usually paid in 1–2 business days"
            actions={[{ label: 'Request withdrawal', icon: <MoneySend />, variant: 'accent' }]}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <MiniStat icon={<Timer1 />} label="On its way" value="123,467.00 DA" />
            <MiniStat icon={<MoneyRecive />} label="Withdrawn this year" value="1,284,500.00 DA" />
            <QuotaMeter className="sm:col-span-2" title="Withdrawals this month" used={3} limit={5} context="on Starter plan" resets="resets 1 January" action={{ label: 'Upgrade plan', onClick: () => {} }} />
          </div>
        </div>
        <FilterBar
          search={q}
          onSearchChange={setQ}
          searchPlaceholder="Search by ID"
          action={
            <ExportMenu
              title="Withdrawals"
              rows={visible}
              columns={[
                { header: 'ID', value: (r) => r.id },
                { header: 'Date', value: (r) => r.date },
                { header: 'Requested (DA)', value: (r) => r.requested, align: 'end' },
                { header: 'Received (DA)', value: (r) => r.received ?? '', align: 'end' },
                { header: 'Status', value: (r) => r.status },
              ]}
            />
          }
        />
        <DataTable
          columns={columns}
          rows={visible}
          getRowId={(r) => r.id}
          caption="Withdrawal requests"
          rowActions={(r) => (
            <span className="inline-flex gap-2">
              <button type="button" className={iconOnly} aria-label={`View withdrawal ${r.id}`}>
                <Eye size={16} />
              </button>
              {r.status === 'pending' && (
                <button type="button" className={`${iconOnly} text-error-500`} aria-label={`Cancel withdrawal ${r.id}`} onClick={() => setToCancel(r)}>
                  <Cancel size={16} />
                </button>
              )}
            </span>
          )}
        />
      </div>
      <ConfirmDialog
        open={!!toCancel}
        onOpenChange={(o) => !o && setToCancel(null)}
        destructive
        title="Cancel withdraw request?"
        description="You are about to cancel this withdrawal request. The requested funds will remain in your available balance and can be requested again later based on your plan."
        cancelLabel="Keep request"
        confirmLabel="Yes, cancel request"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 600));
          setRows((l) => l.map((x) => (x.id === toCancel?.id ? { ...x, status: 'cancelled' } : x)));
          notify({ title: 'Withdrawal cancelled', description: 'The funds are back in your available balance.', tone: 'success' });
        }}
      />
    </Shell>
  );
}
export const Withdrawals: Story = { render: () => <WithdrawalsPage /> };

/* ------------------------------------------------------------------ API keys */
function ApiKeysPage() {
  const [rows, setRows] = useState(apiKeys);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const visible = rows.filter((k) => (!q || k.label.toLowerCase().includes(q.toLowerCase())) && (!status || status === 'all' || k.status === status));
  const columns: Column<ApiKeyRow>[] = [
    { id: 'label', header: 'Label', cell: (k) => <span className="font-medium text-gray-900">{k.label}</span> },
    { id: 'secret', header: 'Secret Key', cell: (k) => <SecretKey value={k.secret} disabled={k.status !== 'active'} label={`${k.label} key`} /> },
    { id: 'created', header: 'Created at', cell: (k) => <span className="whitespace-nowrap">{k.created}</span>, hideOnMobile: true },
    { id: 'status', header: 'Status', cell: (k) => <StatusBadge status={k.status} dot={false} /> },
    { id: 'by', header: 'Created by', cell: (k) => k.by, hideOnMobile: true },
  ];
  return (
    <Shell active="keys" workspace="technical">
      <div className={PAGE}>
        <PageHeader
          title="API Keys Management"
          description="Create the API key, you will receive an update when approved."
          actions={
            <button type="button" className={primaryBtn} onClick={() => notify({ title: 'Key requested', description: 'You will be notified when it is approved.', tone: 'success' })}>
              <Add />
              Create New Key
            </button>
          }
        />
        <FilterBar
          search={q}
          onSearchChange={setQ}
          searchPlaceholder="Search by key name"
          controls={
            <FilterDropdown
              value={status}
              onValueChange={setStatus}
              options={[
                { value: 'all', label: 'All', tone: 'brand' },
                { value: 'active', label: 'Active', tone: 'success' },
                { value: 'pending', label: 'Pending', tone: 'yellow' },
                { value: 'suspended', label: 'Suspended', tone: 'neutral' },
                { value: 'inactive', label: 'Inactive', tone: 'warning' },
              ]}
            />
          }
        />
        <InlineAlert>Do not share your API key with others, or expose it in the browser or other client-side code.</InlineAlert>
        <DataTable
          columns={columns}
          rows={visible}
          getRowId={(k) => k.id}
          caption="API keys"
          mobileTitle={(k) => k.label}
          empty={<PageState size="inline" illustration="keys" title="No API keys" description="Create a key to connect your website or app." />}
          rowActions={(k) => {
            const off = k.status !== 'active';
            return (
              <span className="inline-flex gap-2">
                <button type="button" disabled={off} className={iconOnly} aria-label={`Edit ${k.label} key`}>
                  <Edit2 size={16} />
                </button>
                <button type="button" disabled={off} className={`${iconOnly} text-error-500`} aria-label={`Delete ${k.label} key`} onClick={() => setRows((l) => l.filter((x) => x.id !== k.id))}>
                  <Trash size={16} />
                </button>
              </span>
            );
          }}
        />
      </div>
    </Shell>
  );
}
export const ApiKeys: Story = { name: 'API keys', render: () => <ApiKeysPage /> };

/* ------------------------------------------------------------------ Plan & billing */
function InvoiceTable({ rows }: { rows: InvoiceRow[] }) {
  const columns: Column<InvoiceRow>[] = [
    {
      id: 'id',
      header: 'Invoice no.',
      cell: (r) => (
        <span className="inline-flex items-center gap-2 font-medium text-gray-900">
          <Receipt2 size={16} className="text-gray-500" aria-hidden />
          {r.id}
        </span>
      ),
    },
    { id: 'plan', header: 'Plan', cell: (r) => r.plan, hideOnMobile: true },
    { id: 'period', header: 'Billing period', cell: (r) => r.period, hideOnMobile: true },
    { id: 'paid', header: 'Paid on', cell: (r) => r.paidOn, hideOnMobile: true },
    { id: 'amount', header: 'Amount', cell: (r) => <span className="font-semibold">{r.amount}</span> },
    { id: 'status', header: 'Status', cell: () => <StatusBadge status="settled" label="Paid" /> },
  ];
  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      caption="Invoices"
      rowActions={(r) => (
        <button type="button" className={iconOnly} aria-label={`Download ${r.id} as PDF`}>
          <DocumentDownload size={16} />
        </button>
      )}
    />
  );
}

function PlanBillingPage({ initialTab = 'overview' }: { initialTab?: string }) {
  const [tab, setTab] = useState(initialTab);
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  const price = useMemo(() => (m: number) => (cycle === 'monthly' ? `${m.toLocaleString('en-US')} DA` : `${Math.round(m * 12 * 0.8).toLocaleString('en-US')} DA`), [cycle]);
  const period = cycle === 'monthly' ? '/month' : '/year';
  const note = cycle === 'monthly' ? 'Billed monthly · VAT incl.' : 'Billed yearly · VAT incl. · save 20%';
  return (
    <Shell active="billing">
      <div className={PAGE}>
        <PageHeader title="Plan & billing" description="Your plan, what you use of it, and every invoice you paid." />
        <Tabs
          value={tab}
          onValueChange={setTab}
          items={[
            { value: 'plans', label: 'Plans' },
            { value: 'overview', label: 'Overview' },
            { value: 'invoices', label: 'Invoices' },
          ]}
        />
        {tab === 'overview' && (
          <>
            <CurrentPlanCard
              name="Starter"
              cycle="Monthly"
              price="1,500 DA"
              renewsOn="28/12/2026"
              day={11}
              cycleDays={30}
              cycleRange="28/11/2026 – 28/12/2026"
              facts={[
                { icon: <Receipt2 />, label: 'Next payment', value: '1,500 DA' },
                { icon: <Calendar />, label: 'Member since', value: '14 Mar 2026' },
              ]}
              onCancelRenewal={() => {}}
              onChangePlan={() => setTab('plans')}
              onRenew={() => notify({ title: 'Plan renewed', description: 'Starter is active until 28/01/2027.', tone: 'success' })}
            />
            <section className="flex flex-col gap-4 rounded-2xl border border-border-default bg-bg-canvas p-5 leading-normal sm:p-6" aria-label="Plan usage">
              <div>
                <h2 className="text-[16px] font-semibold text-gray-900">Plan usage</h2>
                <p className="text-[13px] text-gray-500">What you use from the Starter plan</p>
              </div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">Plan limits</p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <UsageCard icon={<Monitor />} label="V-TPEs" used={7} limit={10} helper="3 V-TPEs left" />
                <UsageCard icon={<Scan />} label="QR codes" used={31} limit={50} helper="19 codes left" warnAt={0.8} />
                <UsageCard icon={<Key />} label="API keys" used={2} unit="keys in use" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-medium uppercase tracking-wide text-gray-500">This month</p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-[12px] text-gray-700">
                  <Refresh2 size={13} aria-hidden />
                  Resets on 01/01/2027 · in 22 days
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <UsageCard icon={<MoneySend />} label="Withdrawals" used={3} limit={4} helper="1 withdrawal left this month" />
                <UsageCard icon={<Link2 />} label="Active payment links" used={18} limit={25} helper="7 links left this month" warnAt={0.8} />
                <UsageCard icon={<ArrowSwapHorizontal />} label="Transactions" used={1240} limit={2000} helper="760 transactions left this month" />
              </div>
            </section>
            <section className="flex flex-col gap-3" aria-label="Recent invoices">
              <div className="flex flex-wrap items-end justify-between gap-2 leading-normal">
                <div>
                  <h2 className="text-[16px] font-semibold text-gray-900">Recent invoices</h2>
                  <p className="text-[13px] text-gray-500">Download any invoice as PDF for your accounting.</p>
                </div>
                <button type="button" className="focus-ring rounded text-[13px] font-medium text-primary-600" onClick={() => setTab('invoices')}>
                  View all invoices
                </button>
              </div>
              <InvoiceTable rows={invoices} />
            </section>
          </>
        )}
        {tab === 'plans' && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4 leading-normal">
              <div>
                <h2 className="text-[16px] font-semibold text-gray-900">Choose the plan that fits your business</h2>
                <p className="text-[13px] text-gray-500">4 plans · Prices include VAT · Switch or cancel anytime</p>
              </div>
              <BillingToggle value={cycle} onValueChange={setCycle} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <PricingCard icon={<Box />} name="Basic" description="For a single shop starting to accept QR payments" price={price(990)} period={period} billingNote={note} cta={{ label: 'Downgrade' }} featuresTitle={<><b className="font-semibold text-primary-600">Get started</b> with everything you need:</>} features={['3 V-TPEs', '10 QR codes', '1 team member', 'Transaction history', 'Email support']} />
              <PricingCard icon={<Flash />} name="Starter" description="For growing shops with a small team at the counter" price={price(1500)} period={period} billingNote={note} state="current" badge="Your plan" cta={{ label: 'Current plan' }} featuresTitle={<><b className="font-semibold text-gray-900">Everything in Basic,</b> plus more room to grow:</>} features={['10 V-TPEs', '50 QR codes', '3 team members', 'Payment links', 'Export to Excel & PDF']} />
              <PricingCard icon={<Award />} name="Professional" description="For busy merchants running several points of sale" price={price(2380)} period={period} billingNote={note} state="featured" badge="Most popular" cta={{ label: 'Upgrade' }} featuresTitle={<><b className="font-semibold text-gray-900">Everything in Starter,</b> plus tools to scale:</>} features={['25 V-TPEs', '200 QR codes', '10 team members', 'API & webhooks', 'Advanced reports', 'Priority support']} />
              <PricingCard icon={<Crown1 />} name="Organization" description="For chains and businesses with many branches" price={price(4900)} period={period} billingNote={note} cta={{ label: 'Upgrade' }} featuresTitle={<><b className="font-semibold text-gray-900">Everything in Professional,</b> plus enterprise controls:</>} features={['Unlimited V-TPEs & QR codes', 'Unlimited team members', 'Multi-branch management', 'Dedicated account manager', 'Custom onboarding']} />
            </div>
            <InlineAlert tone="info">Upgrades apply right away and you only pay the difference for the days left. Downgrades start at your next renewal on 28/12/2026.</InlineAlert>
          </>
        )}
        {tab === 'invoices' && <InvoiceTable rows={[...invoices, ...invoices.map((i) => ({ ...i, id: i.id.replace('2026', '2025') }))]} />}
      </div>
    </Shell>
  );
}
export const PlanBillingOverview: Story = { name: 'Plan & billing · overview', render: () => <PlanBillingPage /> };
export const PlanBillingPlans: Story = { name: 'Plan & billing · plans', render: () => <PlanBillingPage initialTab="plans" /> };
