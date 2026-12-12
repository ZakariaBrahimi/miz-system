import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactElement } from 'react';
import { AreaChart, ChartLegend } from '../components/AreaChart';
import { AttentionList } from '../components/AttentionList';
import { BalanceCard } from '../components/BalanceCard';
import { DashboardCard, DeltaPill } from '../components/DashboardCard';
import { DateRangePicker } from '../components/DateRangePicker';
import { DonutBreakdown } from '../components/DonutChart';
import { FilterDropdown } from '../components/FilterDropdown';
import { KpiCard } from '../components/KpiCard';
import { PeriodPicker } from '../components/PeriodPicker';
import { RecentOperations } from '../components/RecentOperations';
import { CopyableId, RowActions } from '../components/RowActions';
import { Meter, Sparkline } from '../components/Sparkline';
import { StatCard, type StatCardColor } from '../components/StatCard';
import { TransactionSummaryBanner } from '../components/TransactionSummaryBanner';
import { PaymentMethodLabel, PaymentStatus, PayoutDestination, SourceTag, type PaymentStatusValue, type TransactionSource } from '../components/TransactionTags';
import { Chart, EmptyWallet, Global, Link2, MoneyRecive, Receipt2, ScanBarcode, TickCircle } from '../icons';
import { attention as attentionData, methodSegments, operations, volumeSeries } from './NewVersion.data';

/*
 * Components from the partner Figma file's "🚀 New Version" page and "new version · Components" page.
 */
const meta: Meta = { title: 'Partner new version/Components', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

export const KpiCards: Story = {
  render: () => (
    <div className="grid max-w-[696px] grid-cols-1 gap-5 sm:grid-cols-2">
      <KpiCard icon={<Chart />} label="Payment volume" value="12.4M" unit="DZD" delta={{ trend: 'up', label: '21.4%' }} visual={<Sparkline data={[3, 4, 3.6, 4.4, 4.1, 5, 4.7, 5.6, 5.3, 6.2]} label="Rising" />} />
      <KpiCard icon={<TickCircle />} label="Success rate" value={96.4} format={{ maximumFractionDigits: 1 }} unit="%" delta={{ trend: 'up', label: '1.2 pts' }} visual={<Meter value={0.964} label="Success rate" />} />
      <KpiCard icon={<Receipt2 />} label="Average ticket" value={4820} unit="DZD" delta={{ trend: 'down', label: '3.1%' }} visual={<Sparkline tone="error" data={[6, 5.8, 6.1, 5.7, 5.9, 5.6, 5.8, 5.5, 5.6, 5.4]} label="Falling" />} />
      <KpiCard icon={<ScanBarcode />} label="Active QR codes" value={10} unit="of 13" delta={{ trend: 'neutral', label: '2 new' }} visual={<Meter value={10} max={13} label="QR codes used" />} />
      <KpiCard icon={<Chart />} label="Loading" value={0} loading />
    </div>
  ),
};

const statColors: { color: StatCardColor; label: string; icon: ReactElement; value: number }[] = [
  { color: 'primary', label: 'Total Volume', icon: <EmptyWallet />, value: 1200 },
  { color: 'blue', label: 'VTPE transactions', icon: <ScanBarcode />, value: 123467 },
  { color: 'green', label: 'Payment Gateway', icon: <Global />, value: 1200 },
  { color: 'purple', label: 'Payment link', icon: <Link2 />, value: 123467 },
  { color: 'red', label: 'Paid Links', icon: <EmptyWallet />, value: 0 },
  { color: 'orange', label: 'Total Volume', icon: <EmptyWallet />, value: 1200 },
];

function StatCardsDemo() {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-6">
      {(['up', 'down'] as const).map((dir) => (
        <div key={dir} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {statColors.map((s, i) => (
            <StatCard key={i} {...s} trend={{ direction: dir, value: `${dir === 'up' ? '+' : '-'} 21%` }} />
          ))}
        </div>
      ))}
      <p className="text-sm text-text-muted">As a filter (click a card):</p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {statColors.slice(1, 4).map((s, i) => (
          <StatCard key={i} {...s} selected={selected === i} onClick={() => setSelected(selected === i ? null : i)} trend={{ direction: 'up', value: '+ 21%' }} />
        ))}
      </div>
    </div>
  );
}
export const StatCards: Story = { render: () => <StatCardsDemo /> };

function BalanceDemo() {
  return (
    <div className="max-w-[400px]">
      <BalanceCard
        amount={7425}
        facts={[
          { label: 'Pending settlement', value: '2,140.00 DZD' },
          { label: 'Next payout', value: 'Dec 9' },
        ]}
        actions={[{ label: 'Withdraw', icon: <MoneyRecive /> }, { label: 'Create QR code' }]}
        className="h-[248px]"
      />
    </div>
  );
}
export const Balance: Story = { render: () => <BalanceDemo /> };

function PeriodDemo() {
  const [p, setP] = useState('30d');
  return (
    <div className="flex flex-col items-start gap-3">
      <PeriodPicker label="Period" value={p} onValueChange={setP} options={[{ value: 'today', label: 'Today' }, { value: '7d', label: '7D' }, { value: '30d', label: '30D' }, { value: '12m', label: '12M' }]} />
      <p className="text-sm text-text-muted">Selected: {p} (use arrow keys)</p>
    </div>
  );
}
export const Period: Story = { render: () => <PeriodDemo /> };

export const PaymentVolumeChart: Story = {
  render: () => (
    <DashboardCard title="Payment volume" aside={<ChartLegend />} className="max-w-[736px]">
      <p className="-mt-3 flex flex-wrap items-center gap-2.5">
        <span className="text-[24px] font-semibold text-gray-900">12,436,800</span>
        <span className="text-[13px] font-medium text-gray-400">DZD</span>
        <DeltaPill trend="up">21.4% vs last 30 days</DeltaPill>
      </p>
      <AreaChart data={volumeSeries} label="Payment volume, last 30 days" defaultActive={11} />
    </DashboardCard>
  ),
};

export const PaymentMethods: Story = {
  render: () => (
    <DashboardCard title="Payment methods" aside={<span className="text-[12px] text-gray-400">30 days</span>} className="max-w-[360px]">
      <DonutBreakdown segments={methodSegments} total="8,214" totalLabel="payments" />
    </DashboardCard>
  ),
};

function AttentionDemo() {
  const [items, setItems] = useState(attentionData);
  return (
    <div className="max-w-[360px]">
      <AttentionList items={items} onDismiss={(id) => setItems((l) => l.filter((x) => x.id !== id))} />
    </div>
  );
}
export const NeedsAttention: Story = { render: () => <AttentionDemo /> };

export const Operations: Story = {
  render: () => (
    <div className="flex max-w-[736px] flex-col gap-6">
      <RecentOperations rows={operations} onViewAll={() => {}} onRowClick={() => {}} />
      <RecentOperations rows={[]} loading />
    </div>
  ),
};

export const Tags: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        {(['vtpe-business', 'vtpe-classic', 'payment-link', 'gateway', 'market'] as TransactionSource[]).map((s) => (
          <SourceTag key={s} source={s} />
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {(['accepted', 'rejected', 'failed', 'pending', 'refunded'] as PaymentStatusValue[]).map((s) => (
          <PaymentStatus key={s} status={s} />
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {(['paid', 'pending', 'failed'] as PaymentStatusValue[]).map((s) => (
          <PaymentStatus key={s} status={s} variant="dot" />
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <PayoutDestination destination="bank-account" />
        <PayoutDestination destination="balance" />
      </div>
      <div className="flex flex-wrap gap-4">
        <PaymentMethodLabel method="mizaniya-pay" />
        <PaymentMethodLabel method="cib-edahabia" />
      </div>
    </div>
  ),
};

function ActionsDemo() {
  const [enabled, setEnabled] = useState(true);
  return (
    <div className="flex flex-col items-start gap-6">
      <RowActions itemLabel="transaction 1234" onView={() => {}} onEdit={() => {}} onDelete={() => {}} enabled={enabled} onToggle={setEnabled} />
      <CopyableId value="123450000012345" truncate={5} textClassName="text-[12px] text-gray-900" />
    </div>
  );
}
export const Actions: Story = { render: () => <ActionsDemo /> };

function FiltersDemo() {
  const [status, setStatus] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-start gap-6">
      <FilterDropdown
        value={status}
        onValueChange={setStatus}
        options={[
          { value: 'all', label: 'All', tone: 'brand' },
          { value: 'active', label: 'Active', tone: 'success' },
          { value: 'suspended', label: 'Suspend', tone: 'yellow' },
          { value: 'expired', label: 'Invite Expired', tone: 'error' },
          { value: 'sent', label: 'Invite Sent', tone: 'neutral' },
        ]}
      />
      <DateRangePicker today={new Date(2025, 8, 9)} />
      <DateRangePicker today={new Date(2025, 8, 9)} defaultValue={{ from: new Date(2025, 8, 10), to: new Date(2025, 8, 15) }} />
    </div>
  );
}
export const Filters: Story = { render: () => <FiltersDemo /> };

export const SummaryBanner: Story = {
  render: () => (
    <TransactionSummaryBanner
      className="max-w-[1133px]"
      onBack={() => {}}
      breadcrumb={[{ label: 'Transactions', onClick: () => {} }, { label: '12344545456' }]}
      status={{ label: 'Accepted' }}
      amount="540893.10"
      fee={<>200<span className="text-[9px] font-normal">dzd</span></>}
      transactionId="1234567890456"
      paymentMethod="Mizaniya Pay"
      payoutTo="Bank Account"
      dateTime="12/12/2025  at 13:13:13"
      onDownloadReceipt={() => {}}
    />
  ),
};

