import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { StatusBadge } from '../components/Badge';
import { Pagination, pageRange } from '../components/Pagination';
import { DataTable, type Column, type SortState } from '../components/DataTable';
import { Checkbox } from '../components/Checkbox';
import { Add, getIcon } from '../icons';

describe('icons', () => {
  it('render with currentColor and 24px by default (React 19 defaultProps fix)', () => {
    const { container } = render(<Add />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('24');
    expect(container.querySelector('path')!.getAttribute('stroke')).toBe('currentColor');
  });
  it('getIcon returns a cached icon component', () => {
    expect(getIcon('Wallet3')).toBe(getIcon('Wallet3'));
  });
});

describe('Button', () => {
  it('keeps its label in the layout while loading and is disabled + busy', () => {
    render(<Button loading>Save changes</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(within(btn).getByText('Save changes')).toBeInTheDocument();
    expect(within(btn).getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });
  it('fires onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('Input', () => {
  it('wires label, error message and aria-invalid', () => {
    render(<Input label="Email" error="This field is required." />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('This field is required.');
  });
  it('toggles password visibility', async () => {
    render(<Input label="Password" type="password" defaultValue="secret" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await userEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });
  it('clears an uncontrolled value', async () => {
    render(<Input label="Name" clearable defaultValue="Ali" />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByLabelText('Name')).toHaveValue('');
  });
  it('shows a character counter', () => {
    render(<Input label="Name" maxLength={10} showCount defaultValue="abc" />);
    expect(screen.getByText('3/10')).toBeInTheDocument();
  });
});

describe('StatusBadge', () => {
  it('uses readable labels', () => {
    render(<StatusBadge status="invite-expired" />);
    expect(screen.getByText('Invite Expired')).toBeInTheDocument();
  });
});

describe('Pagination', () => {
  it('builds ranges with ellipses', () => {
    expect(pageRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageRange(5, 20)).toEqual([1, '…', 4, 5, 6, '…', 20]);
    expect(pageRange(1, 20)).toEqual([1, 2, '…', 20]);
  });
  it('shows a correct range summary (Figma said "showing 1 to 1 of entries")', () => {
    render(<Pagination page={2} pageSize={9} total={27} onPageChange={() => {}} />);
    expect(screen.getByText('Showing 10–18 of 27')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
  });
});

type Row = { id: string; name: string };
const cols: Column<Row>[] = [{ id: 'name', header: 'Name', cell: (r) => r.name, sortable: true }];

function TableHarness() {
  const [sort, setSort] = useState<SortState>(null);
  const [sel, setSel] = useState<string[]>([]);
  return (
    <>
      <DataTable columns={cols} rows={[{ id: '1', name: 'A' }, { id: '2', name: 'B' }]} getRowId={(r) => r.id} sort={sort} onSortChange={setSort} selectable selectedIds={sel} onSelectionChange={setSel} />
      <output data-testid="state">{JSON.stringify({ sort, sel })}</output>
    </>
  );
}

describe('DataTable', () => {
  it('cycles sort asc → desc → none', async () => {
    render(<TableHarness />);
    const header = screen.getAllByRole('button', { name: /Name/ })[0]!;
    await userEvent.click(header);
    expect(screen.getByTestId('state').textContent).toContain('"direction":"asc"');
    await userEvent.click(header);
    expect(screen.getByTestId('state').textContent).toContain('"direction":"desc"');
    await userEvent.click(header);
    expect(screen.getByTestId('state').textContent).toContain('"sort":null');
  });
  it('selects all rows from the header checkbox', async () => {
    render(<TableHarness />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByTestId('state').textContent).toContain('"sel":["1","2"]');
  });
});

describe('Checkbox', () => {
  it('is labelled and toggles', async () => {
    render(<Checkbox label="View vTPE" />);
    const box = screen.getByRole('checkbox', { name: 'View vTPE' });
    await userEvent.click(box);
    expect(box).toHaveAttribute('data-state', 'checked');
  });
});
