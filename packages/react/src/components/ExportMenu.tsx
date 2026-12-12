import { DropdownMenu } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { DocumentDownload, DocumentText, Export } from '../icons';
import { cn } from '../lib/cn';
import { downloadCsv, printTable, type ExportColumn } from '../lib/export';
import { transitions, useMizTransition } from '../motion';

export interface ExportMenuProps<T> {
  columns: ExportColumn<T>[];
  /** The rows to export: pass the filtered rows so the file matches what the user sees. */
  rows: T[];
  /** File name without extension and PDF title, e.g. "Transactions · 01/09–24/09/2025". */
  title: string;
  /** Override the built-in CSV / PDF behaviour (e.g. to export server-side). */
  onExport?: (format: 'csv' | 'pdf') => void;
  label?: string;
  className?: string;
}

/** "Export" button with CSV (Excel) and PDF options; exports exactly the filtered rows. */
export function ExportMenu<T>({ columns, rows, title, onExport, label = 'Export', className }: ExportMenuProps<T>) {
  const [open, setOpen] = useState(false);
  const t = useMizTransition(transitions.fast);
  const run = (format: 'csv' | 'pdf') => {
    if (onExport) return onExport(format);
    const name = title.replace(/[\\/:*?"<>|]+/g, '-');
    if (format === 'csv') downloadCsv(columns, rows, name);
    else printTable({ title, columns, rows, dir: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr' });
  };
  const item = 'focus-ring flex cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2 outline-none data-[highlighted]:bg-gray-50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50';
  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger
        className={cn(
          'focus-ring inline-flex h-10 items-center gap-2 rounded-[10px] border border-border-default bg-bg-canvas px-3.5 text-[13px] font-medium leading-normal text-gray-700 hover:bg-gray-50',
          className,
        )}
      >
        <Export size={18} aria-hidden />
        {label}
      </DropdownMenu.Trigger>
      <AnimatePresence>
        {open && (
          <DropdownMenu.Portal forceMount>
            <DropdownMenu.Content asChild align="end" sideOffset={6} forceMount>
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={t}
                className="z-50 w-64 rounded-xl border border-border-default bg-bg-canvas p-1.5 shadow-[0_12px_32px_rgba(15,23,42,0.12)]"
              >
                <DropdownMenu.Label className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium uppercase leading-normal tracking-wide text-gray-500">
                  {rows.length} {rows.length === 1 ? 'row' : 'rows'} · current filters
                </DropdownMenu.Label>
                <DropdownMenu.Item className={item} disabled={!rows.length} onSelect={() => run('csv')}>
                  <DocumentDownload size={18} className="mt-0.5 shrink-0 text-success-500" aria-hidden />
                  <span className="leading-normal">
                    <span className="block text-[13px] font-medium text-gray-900">CSV for Excel</span>
                    <span className="block text-[12px] text-gray-500">Opens in Excel, Sheets, Numbers</span>
                  </span>
                </DropdownMenu.Item>
                <DropdownMenu.Item className={item} disabled={!rows.length} onSelect={() => run('pdf')}>
                  <DocumentText size={18} className="mt-0.5 shrink-0 text-error-500" aria-hidden />
                  <span className="leading-normal">
                    <span className="block text-[13px] font-medium text-gray-900">PDF</span>
                    <span className="block text-[12px] text-gray-500">Print-ready A4 report</span>
                  </span>
                </DropdownMenu.Item>
              </motion.div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        )}
      </AnimatePresence>
    </DropdownMenu.Root>
  );
}
