import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { SecretKey } from '../components/AccessBits';
import { AreaChart } from '../components/AreaChart';
import { BottomNav } from '../components/BottomNav';
import { ColorModeToggle, type ColorMode } from '../components/ColorMode';
import { LiveIndicator, NewItemsPill } from '../components/LiveUpdates';
import { MoreMenu } from '../components/MoreMenu';
import { BillingToggle, QuotaMeter, UsageCard } from '../components/PlanBilling';
import { QrCode } from '../components/QrCode';
import { Element3, Key, ReceiptItem } from '../icons';
import { toCsv } from '../lib/export';

describe('toCsv', () => {
  it('quotes separators and neutralises spreadsheet formulas', () => {
    const csv = toCsv(
      [
        { header: 'Name', value: (r: { n: string; a: number }) => r.n },
        { header: 'Amount', value: (r: { n: string; a: number }) => r.a },
      ],
      [
        { n: 'Atelier, "Kenza"', a: 1500 },
        { n: '=HYPERLINK("x")', a: -2 },
      ],
    );
    expect(csv.split('\r\n')).toEqual(['Name,Amount', '"Atelier, ""Kenza""",1500', `"'=HYPERLINK(""x"")",-2`]);
  });
});

describe('ColorModeToggle', () => {
  it('is a pressed-state toggle for dark mode', async () => {
    function Demo() {
      const [mode, setMode] = useState<ColorMode>('light');
      return <ColorModeToggle mode={mode} onModeChange={setMode} />;
    }
    render(<Demo />);
    const btn = screen.getByRole('button', { name: 'Dark mode' });
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(btn);
    expect(btn).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Live updates', () => {
  it('LiveIndicator pauses and NewItemsPill pluralises', async () => {
    const onLive = vi.fn();
    const { rerender } = render(<LiveIndicator live onLiveChange={onLive} />);
    await userEvent.click(screen.getByRole('button', { name: /Live updates on/ }));
    expect(onLive).toHaveBeenCalledWith(false);
    const onClick = vi.fn();
    rerender(<NewItemsPill count={3} onClick={onClick} />);
    await userEvent.click(screen.getByRole('button', { name: '3 new transactions' }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('BillingToggle', () => {
  it('is a radio group and switches with arrow keys', async () => {
    function Demo() {
      const [v, setV] = useState<'monthly' | 'yearly'>('monthly');
      return <BillingToggle value={v} onValueChange={setV} />;
    }
    render(<Demo />);
    const monthly = screen.getByRole('radio', { name: 'Monthly' });
    expect(monthly).toHaveAttribute('aria-checked', 'true');
    monthly.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Yearly/ })).toHaveAttribute('aria-checked', 'true');
  });
});

describe('Usage meters', () => {
  it('QuotaMeter and UsageCard expose values and warnings in text', () => {
    render(
      <>
        <QuotaMeter title="Withdrawals this month" used={3} limit={5} />
        <UsageCard icon={<Key />} label="Withdrawals" used={3} limit={4} />
        <UsageCard icon={<Key />} label="API keys" used={2} unit="keys in use" />
      </>,
    );
    expect(screen.getAllByRole('progressbar')[0]).toHaveAttribute('aria-valuetext', '3 of 5 used, 2 left');
    expect(screen.getByText('Almost full')).toBeInTheDocument();
    expect(screen.getByText('∞ Unlimited')).toBeInTheDocument();
  });
});

describe('SecretKey', () => {
  it('is masked until revealed, and cannot be revealed when disabled', async () => {
    const { rerender } = render(<SecretKey value="mz_test_demo_value_0001" />);
    expect(screen.queryByText(/mz_test/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'View API key' }));
    expect(screen.getByRole('button', { name: 'Hide API key' })).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText(/mz_tes/)).toBeInTheDocument();
    rerender(<SecretKey value="mz_test_demo_value_0002" disabled />);
    expect(screen.getByRole('button', { name: /API key/ })).toBeDisabled();
  });
});

describe('MoreMenu', () => {
  it('opens a named menu and runs the chosen action', async () => {
    const onDelete = vi.fn();
    render(<MoreMenu label="Actions for Annette Black" items={[{ label: 'Edit access', onSelect: () => {} }, 'separator', { label: 'Delete user', destructive: true, onSelect: onDelete }]} />);
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Annette Black' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete user' }));
    expect(onDelete).toHaveBeenCalled();
  });
});

describe('BottomNav', () => {
  it('marks the current page and navigates', async () => {
    const onNavigate = vi.fn();
    render(
      <BottomNav
        position="static"
        activeId="home"
        onNavigate={onNavigate}
        items={[
          { id: 'home', label: 'Home', icon: Element3 },
          { id: 'tx', label: 'Payments', icon: ReceiptItem, badge: 2 },
        ]}
      />,
    );
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(screen.getByRole('button', { name: /Payments/ }));
    expect(onNavigate).toHaveBeenCalledWith('tx', undefined);
  });
});

describe('QrCode', () => {
  it('renders a labelled SVG with modules', () => {
    render(<QrCode value="https://pay.mizaniya.dz/l/link-x4f2" />);
    const svg = screen.getByRole('img', { name: 'QR code for https://pay.mizaniya.dz/l/link-x4f2' });
    expect(svg.querySelector('path')?.getAttribute('d')?.length).toBeGreaterThan(500);
  });
});

describe('AreaChart', () => {
  it('hides the previous-period series when comparison is off', () => {
    const data = [
      { label: 'a', value: 1, previous: 2 },
      { label: 'b', value: 3, previous: 1 },
    ];
    const { rerender } = render(<AreaChart data={data} label="Volume" />);
    expect(screen.getByRole('columnheader', { name: 'Previous period', hidden: true })).toBeInTheDocument();
    rerender(<AreaChart data={data} label="Volume" showPrevious={false} zoomable />);
    expect(screen.queryByRole('columnheader', { name: 'Previous period', hidden: true })).not.toBeInTheDocument();
  });
});
