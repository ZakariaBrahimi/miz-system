import { motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { useMizTransition } from '../motion';

/*
 * Figma: partner dashboard "Payment methods" (9016:187697): 160px donut (CIB / Edahabia #1F4E67,
 * Mizaniya Pay #2F769D, Payment gateway #9CC9E0) with a small gap between segments, total in the
 * middle (22px semibold + 11px caption), and a legend with 10px squares, amount and share.
 * Improvements: segments grow in one after another, hovering or focusing a legend row highlights
 * its segment (and the reverse), and the shares are computed from the data.
 */
export interface DonutSegment {
  label: string;
  value: number;
  color: string;
  /** Shown in the legend instead of the raw value, e.g. "6.72M DZD". */
  display?: ReactNode;
}

export interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  /** Middle text, e.g. 8,214. */
  total?: ReactNode;
  totalLabel?: ReactNode;
  /** Controlled highlight (used by DonutLegend). */
  activeIndex?: number;
  onActiveChange?: (i: number | undefined) => void;
  className?: string;
}

export function DonutChart({ segments, size = 160, thickness = 22, total, totalLabel, activeIndex, onActiveChange, className }: DonutChartProps) {
  const grow = useMizTransition({ duration: 0.8, ease: [0.22, 1, 0.36, 1] });
  const sum = segments.reduce((a, s) => a + s.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const gap = segments.length > 1 ? 3 : 0;
  const starts = segments.map((_, i) => segments.slice(0, i).reduce((a, s) => a + (s.value / sum) * c, 0));

  return (
    <div className={cn('relative inline-flex shrink-0', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        {segments.map((s, i) => {
          const len = (s.value / sum) * c;
          const dash = Math.max(0, len - gap);
          const start = starts[i]!;
          const dim = activeIndex !== undefined && activeIndex !== i;
          return (
            <motion.circle
              key={s.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth={activeIndex === i ? thickness + 4 : thickness}
              strokeDashoffset={-start}
              initial={{ strokeDasharray: `0 ${c}` }}
              animate={{ strokeDasharray: `${dash} ${c - dash}`, opacity: dim ? 0.35 : 1 }}
              transition={{ ...grow, delay: (grow as { duration?: number }).duration ? i * 0.12 : 0 }}
              onPointerEnter={() => onActiveChange?.(i)}
              onPointerLeave={() => onActiveChange?.(undefined)}
              className="cursor-pointer transition-[stroke-width] duration-150"
            />
          );
        })}
      </svg>
      {(total !== undefined || totalLabel) && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center leading-normal">
          {total !== undefined && <span className="text-[22px] font-semibold text-gray-900">{total}</span>}
          {totalLabel && <span className="text-[11px] text-gray-500">{totalLabel}</span>}
        </div>
      )}
    </div>
  );
}

export interface DonutLegendProps {
  segments: DonutSegment[];
  activeIndex?: number;
  onActiveChange?: (i: number | undefined) => void;
  className?: string;
}

export function DonutLegend({ segments, activeIndex, onActiveChange, className }: DonutLegendProps) {
  const sum = segments.reduce((a, s) => a + s.value, 0) || 1;
  return (
    <ul className={cn('flex w-full flex-col gap-2.5', className)}>
      {segments.map((s, i) => (
        <li
          key={s.label}
          tabIndex={0}
          onPointerEnter={() => onActiveChange?.(i)}
          onPointerLeave={() => onActiveChange?.(undefined)}
          onFocus={() => onActiveChange?.(i)}
          onBlur={() => onActiveChange?.(undefined)}
          className={cn(
            'focus-ring flex items-center gap-2.5 rounded-md text-[13px] leading-normal transition-opacity',
            activeIndex !== undefined && activeIndex !== i && 'opacity-50',
          )}
        >
          <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} />
          <span className="truncate text-gray-700">{s.label}</span>
          <span className="flex-1" />
          <span className="whitespace-nowrap font-medium text-gray-900">{s.display ?? s.value.toLocaleString('en-US')}</span>
          <span className="w-9 text-end text-gray-400">{Math.round((s.value / sum) * 100)}%</span>
        </li>
      ))}
    </ul>
  );
}

/** Donut + legend wired together (the whole "Payment methods" card body). */
export function DonutBreakdown({ segments, total, totalLabel, size, className }: Pick<DonutChartProps, 'segments' | 'total' | 'totalLabel' | 'size' | 'className'>) {
  const [active, setActive] = useState<number | undefined>();
  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      <DonutChart segments={segments} total={total} totalLabel={totalLabel} size={size} activeIndex={active} onActiveChange={setActive} className="my-1" />
      <DonutLegend segments={segments} activeIndex={active} onActiveChange={setActive} />
    </div>
  );
}
