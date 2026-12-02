import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown2 } from '../icons';
import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { Checkbox } from './Checkbox';
import { Skeleton } from './Skeleton';

/*
 * Figma: partner "table" (Users Management, Key management, Withdrawals…): bordered card, header row,
 * 52px rows, status badges, row actions, pagination underneath.
 * Improvements: sticky header, sortable columns with rotating arrow, bulk selection, skeleton rows
 * while loading, rows fade in on first load and collapse out when removed, empty state slot,
 * and below 768px rows become stacked cards instead of a sideways-scrolling table.
 */
export interface Column<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  sortable?: boolean;
  align?: 'start' | 'center' | 'end';
  width?: number | string;
  /** Hide in the mobile card layout. */
  hideOnMobile?: boolean;
}

export type SortState = { id: string; direction: 'asc' | 'desc' } | null;

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  loading?: boolean;
  skeletonRows?: number;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Rendered in the last column (and the card footer on mobile). */
  rowActions?: (row: T) => ReactNode;
  actionsHeader?: ReactNode;
  empty?: ReactNode;
  /** Text for the mobile card title (defaults to the first column). */
  mobileTitle?: (row: T) => ReactNode;
  caption?: string;
  className?: string;
}

const alignCls = { start: 'text-start', center: 'text-center', end: 'text-end' };

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  loading,
  skeletonRows = 6,
  sort,
  onSortChange,
  selectable,
  selectedIds = [],
  onSelectionChange,
  rowActions,
  actionsHeader = 'Actions',
  empty,
  mobileTitle,
  caption,
  className,
}: DataTableProps<T>) {
  // Stagger rows only the first time data appears; later changes animate individually.
  const [staggered, setStaggered] = useState(false);
  useEffect(() => {
    if (!loading && rows.length && !staggered) {
      const t = setTimeout(() => setStaggered(true), 600);
      return () => clearTimeout(t);
    }
  }, [loading, rows.length, staggered]);
  const firstLoad = !staggered;
  const rowT = useMizTransition(transitions.base);
  const spin = useMizTransition(transitions.snappy);

  const ids = rows.map(getRowId);
  const allSelected = ids.length > 0 && ids.every((id) => selectedIds.includes(id));
  const someSelected = !allSelected && ids.some((id) => selectedIds.includes(id));
  const toggleAll = () => onSelectionChange?.(allSelected ? selectedIds.filter((id) => !ids.includes(id)) : [...new Set([...selectedIds, ...ids])]);
  const toggleOne = (id: string) => onSelectionChange?.(selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  const cycleSort = (id: string) => {
    if (!onSortChange) return;
    if (sort?.id !== id) onSortChange({ id, direction: 'asc' });
    else if (sort.direction === 'asc') onSortChange({ id, direction: 'desc' });
    else onSortChange(null);
  };

  const showEmpty = !loading && rows.length === 0;
  const colSpan = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0);

  return (
    <div className={cn('overflow-hidden rounded-lg border border-border-default bg-bg-canvas', className)}>
      {/* Desktop / tablet table */}
      <div className="hidden max-h-[inherit] overflow-auto md:block">
        <table className="w-full border-collapse text-md">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="sticky top-0 z-10 bg-bg-surface">
            <tr className="border-b border-border-default">
              {selectable && (
                <th scope="col" className="w-12 ps-4 text-start">
                  <Checkbox aria-label="Select all rows" checked={allSelected ? true : someSelected ? 'indeterminate' : false} onCheckedChange={toggleAll} />
                </th>
              )}
              {columns.map((col) => {
                const active = sort?.id === col.id;
                return (
                  <th
                    key={col.id}
                    scope="col"
                    style={{ width: col.width }}
                    aria-sort={active ? (sort!.direction === 'asc' ? 'ascending' : 'descending') : col.sortable ? 'none' : undefined}
                    className={cn('h-12 px-4 font-medium whitespace-nowrap text-text-default', alignCls[col.align ?? 'start'])}
                  >
                    {col.sortable ? (
                      <button type="button" onClick={() => cycleSort(col.id)} className="focus-ring -mx-1 inline-flex items-center gap-1 rounded-sm px-1 hover:text-text-brand">
                        {col.header}
                        <motion.span
                          animate={{ rotate: active && sort!.direction === 'desc' ? 180 : 0, opacity: active ? 1 : 0.35 }}
                          transition={spin}
                          className="inline-flex"
                        >
                          <ArrowDown2 size={14} className="rotate-180" />
                        </motion.span>
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
              {rowActions && (
                <th scope="col" className="h-12 px-4 text-center font-medium whitespace-nowrap text-text-default">
                  {actionsHeader}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading &&
              Array.from({ length: skeletonRows }, (_, i) => (
                <tr key={`sk${i}`} className="border-b border-gray-100 last:border-0">
                  {Array.from({ length: colSpan }, (_, j) => (
                    <td key={j} className="h-[52px] px-4">
                      <Skeleton className="h-4" style={{ width: `${50 + ((i * 7 + j * 13) % 40)}%` }} />
                    </td>
                  ))}
                </tr>
              ))}
            {showEmpty && (
              <tr>
                <td colSpan={colSpan}>{empty ?? <p className="py-12 text-center text-text-muted">No results</p>}</td>
              </tr>
            )}
            <AnimatePresence initial={false}>
              {!loading &&
                rows.map((row, i) => {
                  const id = getRowId(row);
                  const selected = selectedIds.includes(id);
                  return (
                    <motion.tr
                      key={id}
                      layout="position"
                      initial={firstLoad ? { opacity: 0, y: 6 } : { opacity: 0 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ ...rowT, delay: firstLoad ? Math.min(i, 10) * 0.03 : 0 }}
                      aria-selected={selectable ? selected : undefined}
                      className={cn('border-b border-gray-100 transition-colors last:border-0 hover:bg-bg-subtle', selected && 'bg-primary-50 hover:bg-primary-50')}
                    >
                      {selectable && (
                        <td className="w-12 ps-4">
                          <Checkbox aria-label="Select row" checked={selected} onCheckedChange={() => toggleOne(id)} />
                        </td>
                      )}
                      {columns.map((col) => (
                        <td key={col.id} className={cn('h-[52px] px-4 text-text-default', alignCls[col.align ?? 'start'])}>
                          {col.cell(row)}
                        </td>
                      ))}
                      {rowActions && (
                        <td className="px-4">
                          <div className="flex items-center justify-center gap-2">{rowActions(row)}</div>
                        </td>
                      )}
                    </motion.tr>
                  );
                })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Mobile cards (Figma 412px screens) */}
      <ul className="divide-y divide-gray-100 md:hidden" aria-label={caption}>
        {loading &&
          Array.from({ length: Math.min(skeletonRows, 4) }, (_, i) => (
            <li key={`msk${i}`} className="space-y-2 p-4">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-2/3" />
            </li>
          ))}
        {showEmpty && <li>{empty ?? <p className="py-12 text-center text-text-muted">No results</p>}</li>}
        <AnimatePresence initial={false}>
          {!loading &&
            rows.map((row) => {
              const id = getRowId(row);
              const selected = selectedIds.includes(id);
              const [first, ...rest] = columns.filter((c) => !c.hideOnMobile);
              return (
                <motion.li key={id} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} transition={rowT} className={cn('p-4', selected && 'bg-primary-50')}>
                  <div className="flex items-start gap-3">
                    {selectable && <Checkbox aria-label="Select row" checked={selected} onCheckedChange={() => toggleOne(id)} className="mt-0.5" />}
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-text-strong">{mobileTitle ? mobileTitle(row) : first?.cell(row)}</div>
                      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                        {rest.map((col) => (
                          <div key={col.id} className="contents">
                            <dt className="text-text-muted">{col.header}</dt>
                            <dd className="min-w-0 text-end text-text-default">{col.cell(row)}</dd>
                          </div>
                        ))}
                      </dl>
                      {rowActions && <div className="mt-3 flex justify-end gap-2">{rowActions(row)}</div>}
                    </div>
                  </div>
                </motion.li>
              );
            })}
        </AnimatePresence>
      </ul>
    </div>
  );
}
