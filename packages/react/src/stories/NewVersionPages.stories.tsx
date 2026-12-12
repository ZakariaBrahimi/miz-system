import type { Meta, StoryObj } from '@storybook/react-vite';
import { useMemo, useState } from 'react';
import { AreaChart, ChartLegend } from '../components/AreaChart';
import { AppShell } from '../components/AppShell';
import { AttentionList } from '../components/AttentionList';
import { BalanceCard } from '../components/BalanceCard';
import { DashboardCard, DeltaPill } from '../components/DashboardCard';
import { DataTable, type Column } from '../components/DataTable';
import { DateRangePicker } from '../components/DateRangePicker';
import { DonutBreakdown } from '../components/DonutChart';
import { FilterDropdown } from '../components/FilterDropdown';
import { KpiCard } from '../components/KpiCard';
import { PeriodPicker } from '../components/PeriodPicker';
import { PlanCard } from '../components/PlanCard';
import { RecentOperations } from '../components/RecentOperations';
import { CopyableId, RowActions } from '../components/RowActions';
import { Sidebar } from '../components/Sidebar';
import { Meter, Sparkline } from '../components/Sparkline';
import { StatCard } from '../components/StatCard';
import { SegmentedControl } from '../components/Tabs';
import { TopBar } from '../components/TopBar';
import { TransactionSummaryBanner } from '../components/TransactionSummaryBanner';
import { PaymentMethodLabel, PaymentStatus, PayoutDestination, SourceTag } from '../components/TransactionTags';
import { Briefcase, Chart, Code, EmptyWallet, Export, Global, Link2, MoneyRecive, Receipt2, ScanBarcode, TickCircle } from '../icons';
import { demoNav } from './Dashboard.data';
import { attention as attentionData, methodSegments, operations, transactions, volumeSeries, type TxRow } from './NewVersion.data';

/*
 * Full pages from the partner Figma "🚀 New Version": Dashboard · redesign (fintech) (9016:186873)
 * and the Transactions screen, built only from @miz/react components.
 */
const meta: Meta = { title: 'Partner new version/Pages', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

function Shell({ active, children }: { active: string; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [workspace, setWorkspace] = useState('business');
  const [current, setCurrent] = useState(active);
  return (
    <AppShell
      className="bg-[#f7f8fa]"
      topBar={<TopBar user={{ name: 'Yacine Fares hierd', role: 'admin' }} balance={540893.1} notifications={12} onToggleSidebar={() => setCollapsed((c) => !c)} onSearch={() => {}} onHelp={() => {}} onLanguage={() => {}} />}
      sidebar={
        <Sidebar
          className="hidden md:flex"
          items={demoNav}
          activeId={current}
          onNavigate={setCurrent}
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
      {children}
    </AppShell>
  );
}

function DashboardPage() {
  const [period, setPeriod] = useState('30d');
  const [items, setItems] = useState(attentionData);
  return (
    <Shell active="dashboard">
      <div className="mx-auto flex max-w-[1116px] flex-col gap-5">
        <header className="flex flex-wrap items-end gap-4 pb-1">
          <div className="min-w-0 basis-full leading-normal md:basis-0 md:flex-1">
            <h1 className="text-[22px] md:text-[26px] font-semibold text-gray-900">Good morning, Aymen</h1>
            <p className="text-[14px] text-gray-500">Here is how your payments are doing · updated 2 min ago</p>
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
          <button type="button" className="focus-ring inline-flex items-center gap-2 rounded-[10px] border border-border-default bg-bg-canvas px-3.5 py-[9px] text-[13px] font-medium leading-normal text-gray-700 hover:bg-gray-50">
            <Export size={18} />
            Export report
          </button>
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
          <DashboardCard title="Payment volume" aside={<ChartLegend />} className="min-h-[380px]">
            <p className="-mt-3 flex flex-wrap items-center gap-2.5 leading-normal">
              <span className="text-[24px] font-semibold text-gray-900">12,436,800</span>
              <span className="text-[13px] font-medium text-gray-400">DZD</span>
              <DeltaPill trend="up">21.4% vs last 30 days</DeltaPill>
            </p>
            <AreaChart data={volumeSeries} label="Payment volume, last 30 days" defaultActive={11} />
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
              <h1 className="text-[18px] font-semibold text-gray-900">Transactions</h1>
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
              </div>
            </div>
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
