import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { AttentionList, type AttentionItemData } from '../components/AttentionList';
import { DateRangePicker, formatDay, type DateRange } from '../components/DateRangePicker';
import { FilterDropdown } from '../components/FilterDropdown';
import { PeriodPicker } from '../components/PeriodPicker';
import { ToggleAction } from '../components/RowActions';
import { Meter } from '../components/Sparkline';
import { StatCard } from '../components/StatCard';
import { PaymentStatus, SourceTag } from '../components/TransactionTags';
import { Warning2 } from '../icons';

describe('PeriodPicker', () => {
  it('is a radio group with one tab stop and arrow-key selection', async () => {
    const onChange = vi.fn();
    render(
      <PeriodPicker label="Period" defaultValue="30d" onValueChange={onChange} options={[{ value: 'today', label: 'Today' }, { value: '7d', label: '7D' }, { value: '30d', label: '30D' }, { value: '12m', label: '12M' }]} />,
    );
    const group = screen.getByRole('radiogroup', { name: 'Period' });
    expect(group).toBeInTheDocument();
    const checked = screen.getByRole('radio', { name: '30D' });
    expect(checked).toHaveAttribute('aria-checked', 'true');
    expect(screen.getAllByRole('radio').filter((r) => r.tabIndex === 0)).toHaveLength(1);
    checked.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('12m');
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('today');
  });
});

describe('DateRangePicker', () => {
  it('picks a start and end day and only commits on Confirm', async () => {
    const onChange = vi.fn();
    render(<DateRangePicker today={new Date(2025, 8, 9)} onValueChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /all time/i }));
    await userEvent.click(screen.getAllByRole('button', { name: /September 10, 2025/ })[0]!);
    await userEvent.click(screen.getAllByRole('button', { name: /September 15, 2025/ })[0]!);
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    const [range] = onChange.mock.calls[0] as [DateRange];
    expect(formatDay(range.from!)).toBe('10/09/2025');
    expect(formatDay(range.to!)).toBe('15/09/2025');
    await waitFor(() => expect(screen.getByRole('button', { name: '10/09/2025 - 15/09/2025' })).toBeInTheDocument());
  });

  it('applies a preset and reports its id', async () => {
    const onChange = vi.fn();
    render(<DateRangePicker today={new Date(2025, 8, 9)} onValueChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: /all time/i }));
    await userEvent.click(screen.getByRole('button', { name: 'Last 3 days' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    const [range, preset] = onChange.mock.calls[0] as [DateRange, string];
    expect(preset).toBe('last-3');
    expect(formatDay(range.from!)).toBe('07/09/2025');
    expect(formatDay(range.to!)).toBe('09/09/2025');
  });
});

describe('FilterDropdown', () => {
  function Demo() {
    const [v, setV] = useState<string | null>(null);
    return (
      <FilterDropdown
        value={v}
        onValueChange={setV}
        options={[
          { value: 'all', label: 'All', tone: 'brand' },
          { value: 'active', label: 'Active', tone: 'success' },
        ]}
      />
    );
  }
  it('selects an option, shows it as a chip and clears it', async () => {
    render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Filter by' }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Active' }));
    expect(await screen.findByRole('button', { name: 'Filter by: Active' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear filter Active' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Filter by' })).toBeInTheDocument());
  });
});

describe('Row actions & tags', () => {
  it('ToggleAction flips between Disable and Enable', async () => {
    function Demo() {
      const [on, setOn] = useState(true);
      return <ToggleAction enabled={on} onToggle={setOn} itemLabel="V-TPE 1" />;
    }
    render(<Demo />);
    await userEvent.click(screen.getByRole('button', { name: 'Disable V-TPE 1' }));
    expect(await screen.findByRole('button', { name: 'Enable V-TPE 1' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('PaymentStatus spells Rejected correctly and SourceTag has its label', () => {
    render(
      <>
        <PaymentStatus status="rejected" />
        <SourceTag source="payment-link" />
      </>,
    );
    expect(screen.getByText('Rejected')).toBeInTheDocument();
    expect(screen.getByText('Payment link')).toBeInTheDocument();
  });

  it('StatCard becomes a toggle button when clickable', () => {
    render(<StatCard icon={<Warning2 />} label="Payment link" value="10" onClick={() => {}} selected />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('Meter exposes progress values', () => {
    render(<Meter value={10} max={13} label="QR codes used" />);
    const bar = screen.getByRole('progressbar', { name: 'QR codes used' });
    expect(bar).toHaveAttribute('aria-valuenow', '10');
    expect(bar).toHaveAttribute('aria-valuemax', '13');
  });
});

describe('AttentionList', () => {
  it('dismisses rows and updates the count', async () => {
    const items: AttentionItemData[] = [
      { id: 'a', icon: <Warning2 />, title: 'Subscription ends in 5 days' },
      { id: 'b', icon: <Warning2 />, title: '1 QR code left' },
    ];
    function Demo() {
      const [list, setList] = useState(items);
      return <AttentionList items={list} onDismiss={(id) => setList((l) => l.filter((x) => x.id !== id))} />;
    }
    render(<Demo />);
    expect(screen.getByText('2')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('button', { name: 'Dismiss' })[0]!);
    await waitFor(() => expect(screen.queryByText('Subscription ends in 5 days')).not.toBeInTheDocument());
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});
