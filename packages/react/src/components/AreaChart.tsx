import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: partner dashboard "Payment volume chart" (9016:187671): 256px tall area chart, dashed
 * "Previous period" line, Primary 500 "This period" line over a fading area, 4 light gridlines with
 * 11px Gray 400 labels on the left, dates under the axis, and a dark tooltip with a crosshair + ring.
 * Improvements: real data instead of a picture, responsive width, the line draws in, the tooltip
 * follows the mouse/touch and the arrow keys (the chart is focusable), and a hidden data table so
 * screen-reader users get the numbers too.
 */
export interface AreaChartPoint {
  /** X axis label, e.g. "Nov 8". */
  label: string;
  /** Longer label for the tooltip, e.g. "Thu, Dec 4". Falls back to `label`. */
  tooltipLabel?: string;
  value: number;
  previous?: number;
}

export interface AreaChartProps {
  data: AreaChartPoint[];
  height?: number;
  /** Formats axis ticks: 3_000_000 → "3M". */
  formatTick?: (v: number) => string;
  /** Formats the tooltip value: "3,420,000 DZD". */
  formatValue?: (v: number) => string;
  /** How many x labels to show (evenly spaced). */
  xTicks?: number;
  /** Extra line in the tooltip; defaults to the change vs. the previous period. */
  tooltipExtra?: (p: AreaChartPoint) => ReactNode;
  /** Accessible name, e.g. "Payment volume, last 30 days". */
  label: string;
  /** Index highlighted before any interaction (Figma shows the tooltip open). */
  defaultActive?: number;
  className?: string;
}

const compact = (v: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(v);

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 5 ? 5 : 10;
  return step * pow;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export function AreaChart({
  data,
  height = 256,
  formatTick = compact,
  formatValue = (v) => `${v.toLocaleString('en-US')} DZD`,
  xTicks = 6,
  tooltipExtra,
  label,
  defaultActive,
  className,
}: AreaChartProps) {
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const gradId = useId();
  const [active, setActive] = useState<number | undefined>(defaultActive);
  const draw = useMizTransition({ duration: 1.1, ease: [0.22, 1, 0.36, 1] });
  const move = useMizTransition(transitions.snappy);

  const left = 44;
  const bottom = 26;
  const plotW = Math.max(0, width - left - 8);
  const plotH = height - bottom;
  const hasPrev = data.some((d) => d.previous !== undefined);
  const max = niceMax(Math.max(...data.flatMap((d) => [d.value, d.previous ?? 0])) * 1.08);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);

  const x = (i: number) => left + (data.length > 1 ? (i / (data.length - 1)) * plotW : plotW / 2);
  const y = (v: number) => plotH - (v / max) * plotH;

  const { line, area, prev } = useMemo(() => {
    const path = (vals: (number | undefined)[]) =>
      vals.reduce<string>((acc, v, i) => (v === undefined ? acc : `${acc}${acc ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`), '');
    const l = path(data.map((d) => d.value));
    return {
      line: l,
      area: data.length ? `${l} L${x(data.length - 1).toFixed(1)} ${plotH} L${x(0).toFixed(1)} ${plotH} Z` : '',
      prev: hasPrev ? path(data.map((d) => d.previous)) : '',
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, width, height, max]);

  const labelIdx = useMemo(() => {
    if (data.length <= xTicks) return data.map((_, i) => i);
    return Array.from({ length: xTicks }, (_, k) => Math.round((k / (xTicks - 1)) * (data.length - 1)));
  }, [data, xTicks]);

  const pick = (clientX: number) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    const px = clientX - rect.left - left;
    const i = Math.round((px / (plotW || 1)) * (data.length - 1));
    setActive(Math.max(0, Math.min(data.length - 1, i)));
  };

  const onKey = (e: KeyboardEvent) => {
    if (!data.length) return;
    const cur = active ?? data.length - 1;
    if (e.key === 'ArrowRight') setActive(Math.min(data.length - 1, cur + 1));
    else if (e.key === 'ArrowLeft') setActive(Math.max(0, cur - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(data.length - 1);
    else if (e.key === 'Escape') setActive(undefined);
    else return;
    e.preventDefault();
  };

  const point = active !== undefined ? data[active] : undefined;
  const extra = point
    ? tooltipExtra
      ? tooltipExtra(point)
      : point.previous
        ? (() => {
            const pct = Math.round(((point.value - point.previous) / point.previous) * 100);
            return <span className={pct >= 0 ? 'text-[#86efac]' : 'text-[#fca5a5]'}>{`${pct >= 0 ? '↑' : '↓'} ${Math.abs(pct)}% vs previous`}</span>;
          })()
        : null
    : null;
  const tipLeft = point && active !== undefined ? Math.min(Math.max(x(active), 70), width - 70) : 0;

  return (
    <div className={cn('relative w-full select-none', className)} style={{ height }} ref={wrapRef}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKey}
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setActive(defaultActive)}
        onBlur={() => setActive(defaultActive)}
        className="focus-ring block touch-pan-y overflow-visible rounded-md"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2f769d" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#2f769d" stopOpacity={0} />
          </linearGradient>
        </defs>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={left} x2={left + plotW + 8} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeOpacity={i === 0 ? 1 : 0.7} />
            <text x={0} y={y(t) + 4} className="fill-gray-400 text-[11px]">
              {formatTick(t)}
            </text>
          </g>
        ))}
        {width > 0 && (
          <g key={`${width}-${data.length}`}>
            <motion.path d={area} fill={`url(#${gradId})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={draw} />
            {prev && (
              <motion.path d={prev} fill="none" stroke="#94a3b8" strokeWidth={1.75} strokeDasharray="5 4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={draw} />
            )}
            <motion.path
              d={line}
              fill="none"
              stroke="#2f769d"
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={draw}
            />
          </g>
        )}
        {labelIdx.map((i) => (
          <text key={i} x={x(i)} y={height - 6} textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'} className="fill-gray-400 text-[11px]">
            {data[i]!.label}
          </text>
        ))}
        {point && active !== undefined && (
          <motion.g initial={false} animate={{ x: x(active) }} transition={move}>
            <line x1={0} x2={0} y1={y(point.value) + 6} y2={plotH} stroke="#2f769d" strokeOpacity={0.35} />
            <motion.circle initial={false} animate={{ cy: y(point.value) }} transition={move} cx={0} r={5} fill="#fff" stroke="#2f769d" strokeWidth={2.5} />
          </motion.g>
        )}
      </svg>

      <AnimatePresence>
        {point && active !== undefined && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0, left: tipLeft, top: y(point.value) - 12 }}
            exit={{ opacity: 0 }}
            transition={move}
            className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-full flex-col gap-0.5 whitespace-nowrap rounded-[10px] bg-gray-900 px-3 py-2 leading-normal shadow-[0_6px_8px_#0000002e]"
          >
            <span className="text-[11px] text-white/70">{point.tooltipLabel ?? point.label}</span>
            <span className="text-[13px] font-semibold text-white">{formatValue(point.value)}</span>
            {extra && <span className="text-[11px] font-medium">{extra}</span>}
          </motion.div>
        )}
      </AnimatePresence>

      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">This period</th>
            {hasPrev && <th scope="col">Previous period</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => (
            <tr key={i}>
              <th scope="row">{d.tooltipLabel ?? d.label}</th>
              <td>{formatValue(d.value)}</td>
              {hasPrev && <td>{d.previous !== undefined ? formatValue(d.previous) : '—'}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The "— This period  - - Previous period" legend from the chart header. */
export function ChartLegend({ items = [{ label: 'This period' }, { label: 'Previous period', dashed: true }] }: { items?: { label: ReactNode; dashed?: boolean; color?: string }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-4">
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-1.5 text-[12px] leading-normal text-gray-500">
          <svg width={16} height={2} aria-hidden className="overflow-visible">
            <line x1={0} x2={16} y1={1} y2={1} stroke={it.color ?? (it.dashed ? '#94a3b8' : '#2f769d')} strokeWidth={2} strokeDasharray={it.dashed ? '3 2' : undefined} />
          </svg>
          {it.label}
        </li>
      ))}
    </ul>
  );
}
