/*
 * Table export helpers used by <ExportMenu>. No dependencies:
 * - CSV gets a UTF-8 BOM so Excel opens Arabic / French text correctly, and every cell is quoted
 *   when needed. Cells starting with = + - @ are prefixed with ' so spreadsheets never run them
 *   as formulas (CSV injection).
 * - PDF goes through the browser's print dialog ("Save as PDF") from a hidden iframe, so the
 *   output is real, selectable text with the app's fonts.
 */

export interface ExportColumn<T> {
  header: string;
  value: (row: T) => string | number | null | undefined;
  align?: 'start' | 'end';
}

const formulaStart = /^[=+\-@\t\r]/;

function csvCell(v: string | number | null | undefined): string {
  if (v === null || v === undefined) return '';
  let s = String(v);
  if (typeof v === 'string' && formulaStart.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv<T>(columns: ExportColumn<T>[], rows: T[]): string {
  const head = columns.map((c) => csvCell(c.header)).join(',');
  const body = rows.map((r) => columns.map((c) => csvCell(c.value(r))).join(','));
  return [head, ...body].join('\r\n');
}

export function downloadFile(content: BlobPart, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsv<T>(columns: ExportColumn<T>[], rows: T[], filename = 'export.csv') {
  downloadFile('﻿' + toCsv(columns, rows), filename.endsWith('.csv') ? filename : `${filename}.csv`, 'text/csv;charset=utf-8');
}

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function tableHtml<T>({ title, subtitle, columns, rows, dir = 'ltr' }: { title: string; subtitle?: string; columns: ExportColumn<T>[]; rows: T[]; dir?: 'ltr' | 'rtl' }) {
  const th = columns.map((c) => `<th class="${c.align === 'end' ? 'e' : ''}">${esc(c.header)}</th>`).join('');
  const tr = rows.map((r) => `<tr>${columns.map((c) => `<td class="${c.align === 'end' ? 'e' : ''}">${esc(c.value(r))}</td>`).join('')}</tr>`).join('');
  return `<!doctype html><html dir="${dir}"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@page{size:A4 landscape;margin:14mm}
body{font-family:Poppins,"IBM Plex Sans Arabic",system-ui,sans-serif;color:#0f172a;font-size:11px;margin:0}
h1{font-size:18px;margin:0 0 2px}p{margin:0 0 14px;color:#64748b}
table{width:100%;border-collapse:collapse}th{background:#f7f8f9;text-align:start;font-weight:600}
th,td{padding:7px 8px;border-bottom:1px solid #e2e8f0}.e{text-align:end}tr{break-inside:avoid}
</style></head><body><h1>${esc(title)}</h1><p>${esc(subtitle ?? `${rows.length} rows · exported ${new Date().toLocaleString()}`)}</p><table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></body></html>`;
}

/** Opens the print dialog for a clean table document (users pick "Save as PDF"). */
export function printTable<T>(opts: { title: string; subtitle?: string; columns: ExportColumn<T>[]; rows: T[]; dir?: 'ltr' | 'rtl' }) {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0';
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(tableHtml(opts));
  doc.close();
  const w = frame.contentWindow!;
  const cleanup = () => setTimeout(() => frame.remove(), 500);
  w.addEventListener('afterprint', cleanup, { once: true });
  setTimeout(() => {
    w.focus();
    w.print();
    cleanup();
  }, 50);
}
