import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useMemo, useState } from 'react';
import { AreaChart, ChartLegend } from '../components/AreaChart';
import { AttentionList } from '../components/AttentionList';
import { BalanceCard } from '../components/BalanceCard';
import { DashboardCard, DeltaPill } from '../components/DashboardCard';
import { DataTable, type Column } from '../components/DataTable';
import { DateRangePicker } from '../components/DateRangePicker';
import { DonutBreakdown } from '../components/DonutChart';
import { ExportMenu } from '../components/ExportMenu';
import { PageState } from '../components/Illustration';
import { LiveIndicator, NewItemsPill } from '../components/LiveUpdates';
import { DashboardSkeleton, TablePageSkeleton } from '../components/PageSkeleton';
import { Switch } from '../components/Switch';
import { FilterDropdown } from '../components/FilterDropdown';
import { KpiCard } from '../components/KpiCard';
import { PeriodPicker } from '../components/PeriodPicker';
import { RecentOperations } from '../components/RecentOperations';
import { CopyableId, RowActions } from '../components/RowActions';
import { Meter, Sparkline } from '../components/Sparkline';
import { StatCard } from '../components/StatCard';
import { TransactionSummaryBanner } from '../components/TransactionSummaryBanner';
import { PaymentMethodLabel, PaymentStatus, PayoutDestination, SourceTag } from '../components/TransactionTags';
import { Chart, EmptyWallet, Global, Link2, MoneyRecive, Receipt2, Refresh2, ScanBarcode, TickCircle } from '../icons';
import { Shell, ghostBtn } from './PartnerShell';
import { attention as attentionData, methodSegments, operations, transactions, volumeSeries, type TxRow } from './NewVersion.data';

/*
 * Full pages from the partner Figma "🚀 New Version": Dashboard · redesign (fintech) (9016:186873)
 * and the Transactions screen, built only from @miz/react components.
 */
const meta: Meta = { title: 'Partner new version/Pages', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

function DashboardPage() {
  const [period, setPeriod] = useState('30d');
  const [items, setItems] = useState(attentionData);
  const [compare, setCompare] = useState(true);
  const [live, setLive] = useState(true);
  return (
    <Shell active="dashboard">
      <div className="mx-auto flex max-w-[1116px] flex-col gap-5">
        <header className="flex flex-wrap items-end gap-4 pb-1">
          <div className="min-w-0 basis-full leading-normal md:basis-0 md:flex-1">
            <h1 className="text-[22px] md:text-[26px] font-semibold text-gray-900">Good morning, Aymen</h1>
            <p className="flex flex-wrap items-center gap-2 text-[14px] text-gray-500">
              Here is how your payments are doing
              <LiveIndicator live={live} onLiveChange={setLive} detail={live ? 'updated just now' : 'updated 2 min ago'} />
            </p>
          </div>
          <PeriodPicker
            label="Period"
            value={period}
            onValueChange={setPeriod}
            options={[
              { value: 'today', label: 'Today' },
              { value: '7d', label: '7D' },
              { value: '30d', label: '30D' },
              { value: '12m', label: '12M' },
            ]}
          />
          <ExportMenu
            label="Export report"
            title="Payment volume · last 30 days"
            rows={volumeSeries}
            columns={[
              { header: 'Date', value: (r) => r.tooltipLabel ?? r.label },
              { header: 'This period (DZD)', value: (r) => r.value, align: 'end' },
              { header: 'Previous period (DZD)', value: (r) => r.previous, align: 'end' },
            ]}
          />
        </header>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-[400px_1fr]" aria-label="Overview">
          <BalanceCard
            className="min-h-[248px]"
            amount={7425}
            facts={[
              { label: 'Pending settlement', value: '2,140.00 DZD' },
              { label: 'Next payout', value: 'Dec 9' },
            ]}
            actions={[{ label: 'Withdraw', icon: <MoneyRecive /> }, { label: 'Create QR code' }]}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <KpiCard icon={<Chart />} label="Payment volume" value="12.4M" unit="DZD" delta={{ trend: 'up', label: '21.4%' }} visual={<Sparkline data={[3, 4, 3.6, 4.4, 4.1, 5, 4.7, 5.6, 5.3, 6.2]} label="Rising" />} />
            <KpiCard icon={<TickCircle />} label="Success rate" value={96.4} format={{ maximumFractionDigits: 1 }} unit="%" delta={{ trend: 'up', label: '1.2 pts' }} visual={<Meter value={0.964} label="Success rate" />} />
            <KpiCard icon={<Receipt2 />} label="Average ticket" value={4820} unit="DZD" delta={{ trend: 'down', label: '3.1%' }} visual={<Sparkline tone="error" data={[6, 5.95, 5.9, 5.92, 5.8, 5.72, 5.68, 5.6, 5.55, 5.48]} label="Falling" />} />
            <KpiCard icon={<ScanBarcode />} label="Active QR codes" value={10} unit="of 13" delta={{ trend: 'neutral', label: '2 new' }} visual={<Meter value={10} max={13} label="QR codes used" />} />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_360px]" aria-label="Charts">
          <DashboardCard
            title="Payment volume"
            aside={
              <div className="flex flex-wrap items-center gap-4">
                <ChartLegend items={compare ? undefined : [{ label: 'This period' }]} />
                <Switch checked={compare} onCheckedChange={setCompare} label="Compare" />
              </div>
            }
            className="min-h-[380px]"
          >
            <p className="-mt-3 flex flex-wrap items-center gap-2.5 leading-normal">
              <span className="text-[24px] font-semibold text-gray-900">12,436,800</span>
              <span className="text-[13px] font-medium text-gray-400">DZD</span>
              <DeltaPill trend="up">21.4% vs last 30 days</DeltaPill>
            </p>
            <AreaChart data={volumeSeries} label="Payment volume, last 30 days. Drag to zoom." defaultActive={11} showPrevious={compare} zoomable />
          </DashboardCard>
          <DashboardCard title="Payment methods" aside={<span className="text-[12px] text-gray-400">30 days</span>}>
            <DonutBreakdown segments={methodSegments} total="8,214" totalLabel="payments" />
          </DashboardCard>
        </section>

        <section className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_360px]" aria-label="Activity">
          <RecentOperations rows={operations} onViewAll={() => {}} onRowClick={() => {}} />
          <AttentionList items={items} onDismiss={(id) => setItems((l) => l.filter((x) => x.id !== id))} />
        </section>
      </div>
    </Shell>
  );
}
export const Dashboard: Story = { render: () => <DashboardPage /> };

function TransactionsPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [rows, setRows] = useState(transactions);
  const [open, setOpen] = useState<TxRow | null>(null);
  const [live, setLive] = useState(true);
  const [incoming, setIncoming] = useState<TxRow[]>([]);
  useEffect(() => {
    if (!live) return;
    let n = 0;
    const timer = window.setInterval(() => {
      n += 1;
      const base = transactions[n % transactions.length]!;
      setIncoming((l) => [{ ...base, id: `98765${Date.now().toString().slice(-9)}${n}`, date: 'Just now', status: n % 4 === 0 ? 'failed' : 'accepted' }, ...l]);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [live]);
  const visible = useMemo(() => (status ? rows.filter((r) => r.status === status) : rows), [rows, status]);
  const columns: Column<TxRow>[] = [
    { id: 'id', header: 'Transaction ID', cell: (r) => <CopyableId value={r.id} truncate={5} textClassName="text-[12px] text-gray-900" /> },
    { id: 'source', header: 'Source', cell: (r) => <SourceTag source={r.source} /> },
    { id: 'method', header: 'Payment methods', cell: (r) => <PaymentMethodLabel method={r.method} /> },
    { id: 'payout', header: 'Payout To', cell: (r) => <PayoutDestination destination={r.payout} className="text-[12px]" />, hideOnMobile: true },
    { id: 'date', header: 'Date & Time', cell: (r) => <span className="whitespace-nowrap text-[12px]">{r.date}</span>, hideOnMobile: true },
    { id: 'amount', header: 'Amount', cell: (r) => <span className="text-[12px] font-semibold">{r.amount.toFixed(2)}DA</span>, align: 'end' },
    { id: 'status', header: 'Status', cell: (r) => <PaymentStatus status={r.status} /> },
  ];
  return (
    <Shell active="transactions">
      <div className="mx-auto flex max-w-[1116px] flex-col gap-6">
        {open ? (
          <TransactionSummaryBanner
            onBack={() => setOpen(null)}
            breadcrumb={[{ label: 'Transactions', onClick: () => setOpen(null) }, { label: open.id }]}
            status={{ label: open.status === 'accepted' ? 'Accepted' : open.status === 'rejected' ? 'Rejected' : 'Failed', tone: open.status === 'accepted' ? 'success' : open.status === 'rejected' ? 'error' : 'warning' }}
            amount="540893.10"
            fee={<>200<span className="text-[9px] font-normal">dzd</span></>}
            transactionId={open.id}
            paymentMethod={open.method === 'mizaniya-pay' ? 'Mizaniya Pay' : 'CIB/Edahabia'}
            payoutTo={open.payout === 'bank-account' ? 'Bank Account' : 'My Balance'}
            dateTime="12/12/2025  at 13:13:13"
            onDownloadReceipt={() => {}}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard color="primary" icon={<EmptyWallet />} label="Total Volume" value={1200} trend={{ direction: 'up', value: '+ 21%' }} />
              <StatCard color="blue" icon={<ScanBarcode />} label="VTPE transactions" value={123467} trend={{ direction: 'up', value: '+ 21%' }} />
              <StatCard color="green" icon={<Global />} label="Payment Gateway" value={1200} trend={{ direction: 'down', value: '- 21%' }} />
              <StatCard color="purple" icon={<Link2 />} label="Payment link" value={123467} trend={{ direction: 'up', value: '+ 21%' }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-[18px] font-semibold text-gray-900">Transactions</h1>
                <LiveIndicator live={live} onLiveChange={setLive} />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <FilterDropdown
                  value={status}
                  onValueChange={setStatus}
                  options={[
                    { value: 'all', label: 'All', tone: 'brand' },
                    { value: 'accepted', label: 'Accepted', tone: 'success' },
                    { value: 'failed', label: 'Failed', tone: 'warning' },
                    { value: 'rejected', label: 'Rejected', tone: 'error' },
                  ]}
                />
                <DateRangePicker />
                <ExportMenu
                  title="Transactions"
                  rows={visible}
                  columns={[
                    { header: 'Transaction ID', value: (r) => r.id },
                    { header: 'Source', value: (r) => r.source },
                    { header: 'Payment method', value: (r) => r.method },
                    { header: 'Payout to', value: (r) => r.payout },
                    { header: 'Date', value: (r) => r.date },
                    { header: 'Amount (DA)', value: (r) => r.amount.toFixed(2), align: 'end' },
                    { header: 'Status', value: (r) => r.status },
                  ]}
                />
              </div>
            </div>
            <NewItemsPill
              className="-my-3"
              count={incoming.length}
              onClick={() => {
                setRows((l) => [...incoming, ...l]);
                setIncoming([]);
              }}
            />
            <DataTable
              columns={columns}
              rows={visible}
              getRowId={(r) => r.id}
              rowActions={(r) => <RowActions itemLabel={`transaction ${r.id}`} onView={() => setOpen(r)} onDelete={() => setRows((l) => l.filter((x) => x.id !== r.id))} />}
              caption="Transactions"
            />
          </>
        )}
      </div>
    </Shell>
  );
}
export const Transactions: Story = { render: () => <TransactionsPage /> };

export const DashboardLoading: Story = {
  name: 'Dashboard · loading',
  render: () => (
    <Shell active="dashboard">
      <div className="mx-auto max-w-[1116px]">
        <DashboardSkeleton />
      </div>
    </Shell>
  ),
};

export const TransactionsLoading: Story = {
  name: 'Transactions · loading',
  render: () => (
    <Shell active="transactions">
      <div className="mx-auto max-w-[1116px]">
        <TablePageSkeleton />
      </div>
    </Shell>
  ),
};

export const FailedToLoad: Story = {
  name: 'Failed to load',
  render: () => (
    <Shell active="links">
      <PageState
        illustration="error"
        title="Failed to load"
        description="An error occurred while loading this page. Check your network and reload to try again."
        action={
          <button type="button" className={ghostBtn} onClick={() => {}}>
            <Refresh2 />
            Reload page
          </button>
        }
      />
    </Shell>
  ),
};

export const Offline: Story = {
  name: 'Offline',
  render: () => (
    <Shell active="dashboard">
      <PageState
        illustration="offline"
        title="You're offline"
        description="We'll refresh your payments automatically as soon as the connection is back."
        action={
          <button type="button" className={ghostBtn} onClick={() => {}}>
            <Refresh2 />
            Try again
          </button>
        }
      />
    </Shell>
  ),
};
