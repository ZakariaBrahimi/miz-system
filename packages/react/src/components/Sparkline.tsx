import { motion } from 'motion/react';
import { useId } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: the 110×36 "Sparkline" and 110×8 "Progress" on the dashboard KPI cards (9016:187552).
 * Improvements: drawn from data instead of a static image, the line draws itself in,
 * and both are labelled for screen readers.
 */
export interface SparklineProps {
  data: number[];
  /** `success` green (Figma: rising), `error` red (falling), `brand` blue. */
  tone?: 'success' | 'error' | 'brand';
  width?: number;
  height?: number;
  /** Accessible summary, e.g. "Rising over the last 30 days". Omit to hide from screen readers. */
  label?: string;
  className?: string;
}

const toneColor = { success: 'var(--miz-color-success-500)', error: 'var(--miz-color-error-500)', brand: 'var(--miz-dash-chart-line)' };

export function Sparkline({ data, tone = 'success', width = 110, height = 36, label, className }: SparklineProps) {
  const id = useId();
  const draw = useMizTransition({ duration: 0.9, ease: [0.22, 1, 0.36, 1] });
  if (data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pad = 1.5;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, pad + (1 - (v - min) / span) * (height - pad * 2)] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  const color = toneColor[tone];
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn('shrink-0 overflow-visible', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: color }} stopOpacity={0.18} />
          <stop offset="100%" style={{ stopColor: color }} stopOpacity={0} />
        </linearGradient>
      </defs>
      <motion.path d={area} fill={`url(#${id})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={draw} />
      <motion.path
        d={line}
        fill="none"
        style={{ stroke: color }}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={draw}
      />
    </svg>
  );
}

export interface MeterProps {
  /** 0–1, or `value` / `max`. */
  value: number;
  max?: number;
  width?: number | string;
  label?: string;
  className?: string;
}

export function Meter({ value, max = 1, width = 110, label, className }: MeterProps) {
  const fill = useMizTransition(transitions.gentle);
  const ratio = Math.max(0, Math.min(1, max ? value / max : 0));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('h-2 shrink-0 overflow-hidden rounded-[4px] bg-primary-100', className)}
      style={{ width }}
    >
      <motion.div className="h-full rounded-[4px] bg-primary-500" initial={{ width: 0 }} animate={{ width: `${ratio * 100}%` }} transition={fill} />
    </div>
  );
}
